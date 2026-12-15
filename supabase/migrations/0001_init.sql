-- Zarifa schema. Run in the Supabase SQL editor (or `supabase db push`).
-- Roles: buyer, seller, admin. Row-level security enforces who can read/write.

create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------- profiles
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  role text not null default 'buyer' check (role in ('buyer','seller','admin')),
  display_name text not null default '',
  seller_type text check (seller_type in ('individual','business')),
  business_name text,
  bio text,
  avatar_url text,
  phone text,
  whatsapp text,
  county text,
  sub_county text,
  town text,
  verified boolean not null default false,
  verification_requested boolean not null default false,
  suspended boolean not null default false,
  is_sample boolean not null default false,
  created_at timestamptz not null default now()
);

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin');
$$;

-- New auth users get a profile. Role comes from sign-up metadata but can
-- never be 'admin' from the client.
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, email, role, display_name, seller_type, business_name)
  values (
    new.id,
    new.email,
    case when new.raw_user_meta_data->>'role' = 'seller' then 'seller' else 'buyer' end,
    coalesce(new.raw_user_meta_data->>'display_name', split_part(new.email, '@', 1)),
    nullif(new.raw_user_meta_data->>'seller_type', ''),
    nullif(new.raw_user_meta_data->>'business_name', '')
  );
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
for each row execute function public.handle_new_user();

-- Users may not change their own role (except buyer -> seller), verified or
-- suspended flags; only admins can.
create or replace function public.guard_profile_update() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if not (public.is_admin() or coalesce(auth.role(), '') = 'service_role') then
    if new.role <> old.role and not (old.role = 'buyer' and new.role = 'seller') then
      raise exception 'not allowed to change role';
    end if;
    new.verified := old.verified;
    new.suspended := old.suspended;
    new.email := old.email;
  end if;
  return new;
end $$;

drop trigger if exists guard_profile_update on public.profiles;
create trigger guard_profile_update before update on public.profiles
for each row execute function public.guard_profile_update();

alter table public.profiles enable row level security;
create policy "profiles are public" on public.profiles for select using (true);
create policy "users update own profile" on public.profiles for update using (auth.uid() = id);
create policy "admins update profiles" on public.profiles for update using (public.is_admin());

-- -------------------------------------------------------------- categories
create table if not exists public.categories (
  slug text primary key,
  name text not null,
  description text not null default '',
  image text not null default '',
  sort_order int not null default 0,
  active boolean not null default true
);
alter table public.categories enable row level security;
create policy "categories readable" on public.categories for select using (true);
create policy "admins manage categories" on public.categories for all using (public.is_admin()) with check (public.is_admin());

-- ---------------------------------------------------------------- listings
create table if not exists public.listings (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  seller_id uuid not null references public.profiles(id) on delete cascade,
  title text not null check (char_length(title) between 3 and 120),
  category_slug text not null references public.categories(slug) on update cascade,
  description text not null default '',
  price numeric(12,2) not null check (price >= 0),
  unit text not null,
  quantity numeric(12,2) not null check (quantity >= 0),
  min_order numeric(12,2),
  images text[] not null default '{}',
  county text not null,
  sub_county text not null default '',
  town text not null default '',
  location_detail text not null default '',
  lat double precision not null,
  lng double precision not null,
  state text not null default 'available' check (state in ('available','paused','sold')),
  moderation text not null default 'pending' check (moderation in ('pending','approved','rejected','removed')),
  moderation_note text,
  featured boolean not null default false,
  is_sample boolean not null default false,
  views int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  search tsvector generated always as (
    to_tsvector('simple', coalesce(title,'') || ' ' || coalesce(description,'') || ' ' || county || ' ' || town || ' ' || sub_county)
  ) stored
);
create index if not exists listings_public_idx on public.listings (moderation, state, created_at desc);
create index if not exists listings_county_idx on public.listings (county);
create index if not exists listings_category_idx on public.listings (category_slug);
create index if not exists listings_search_idx on public.listings using gin (search);

-- Sellers cannot approve or feature their own listings; public coordinates are
-- rounded to ~1km so exact homesteads are never exposed.
create or replace function public.guard_listing_write() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  new.lat := round(new.lat::numeric, 2);
  new.lng := round(new.lng::numeric, 2);
  new.updated_at := now();
  if not (public.is_admin() or coalesce(auth.role(), '') = 'service_role') then
    if tg_op = 'INSERT' then
      new.featured := false;
      new.is_sample := false;
      new.views := 0;
      if new.moderation <> 'approved' or exists (
        select 1 from public.site_settings where key = 'settings'
          and coalesce((value->'moderation'->>'requireApproval')::boolean, true)
      ) then
        new.moderation := 'pending';
      end if;
    else
      new.featured := old.featured;
      new.is_sample := old.is_sample;
      new.seller_id := old.seller_id;
      new.views := old.views;
      -- sellers may only move a listing back to pending (after edits)
      if new.moderation <> old.moderation and new.moderation <> 'pending' then
        new.moderation := old.moderation;
      end if;
      if old.moderation = 'removed' then
        new.moderation := 'removed';
      end if;
      new.moderation_note := old.moderation_note;
    end if;
  end if;
  return new;
end $$;

drop trigger if exists guard_listing_write on public.listings;
create trigger guard_listing_write before insert or update on public.listings
for each row execute function public.guard_listing_write();

alter table public.listings enable row level security;
create policy "public sees approved listings" on public.listings for select
  using (
    (moderation = 'approved' and state <> 'paused'
      and not exists (select 1 from public.profiles p where p.id = seller_id and p.suspended))
    or seller_id = auth.uid() or public.is_admin()
  );
create policy "sellers create listings" on public.listings for insert
  with check (
    seller_id = auth.uid()
    and exists (select 1 from public.profiles p where p.id = auth.uid() and p.role in ('seller','admin') and not p.suspended)
  );
create policy "sellers update own listings" on public.listings for update using (seller_id = auth.uid());
create policy "sellers delete own listings" on public.listings for delete using (seller_id = auth.uid());
create policy "admins manage listings" on public.listings for all using (public.is_admin()) with check (public.is_admin());

create or replace function public.increment_listing_views(listing uuid) returns void
language sql security definer set search_path = public as $$
  update public.listings set views = views + 1 where id = listing and moderation = 'approved';
$$;

-- --------------------------------------------------------------- enquiries
create table if not exists public.enquiries (
  id uuid primary key default gen_random_uuid(),
  listing_id uuid references public.listings(id) on delete set null,
  seller_id uuid references public.profiles(id) on delete cascade,
  buyer_id uuid references public.profiles(id) on delete set null,
  name text not null,
  phone text not null,
  email text,
  message text not null,
  quantity text,
  kind text not null default 'listing' check (kind in ('listing','bulk','logistics','partnership','services','general')),
  status text not null default 'new' check (status in ('new','read','replied','closed')),
  created_at timestamptz not null default now()
);
alter table public.enquiries enable row level security;
create policy "anyone can send an enquiry" on public.enquiries for insert
  with check (status = 'new' and (buyer_id is null or buyer_id = auth.uid()));
create policy "parties read enquiries" on public.enquiries for select
  using (seller_id = auth.uid() or buyer_id = auth.uid() or public.is_admin());
create policy "sellers update enquiry status" on public.enquiries for update
  using (seller_id = auth.uid() or public.is_admin());

-- ----------------------------------------------------------------- reports
create table if not exists public.reports (
  id uuid primary key default gen_random_uuid(),
  listing_id uuid not null references public.listings(id) on delete cascade,
  reporter_id uuid references public.profiles(id) on delete set null,
  reason text not null,
  details text,
  status text not null default 'open' check (status in ('open','resolved','dismissed')),
  created_at timestamptz not null default now()
);
alter table public.reports enable row level security;
create policy "anyone can report" on public.reports for insert with check (status = 'open');
create policy "admins manage reports" on public.reports for all using (public.is_admin()) with check (public.is_admin());

-- ------------------------------------------------- settings, contact, news
create table if not exists public.site_settings (
  key text primary key,
  value jsonb not null
);
alter table public.site_settings enable row level security;
create policy "settings readable" on public.site_settings for select using (true);
create policy "admins manage settings" on public.site_settings for all using (public.is_admin()) with check (public.is_admin());

create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text,
  phone text,
  subject text not null,
  message text not null,
  handled boolean not null default false,
  created_at timestamptz not null default now()
);
alter table public.contact_messages enable row level security;
create policy "anyone can send a message" on public.contact_messages for insert with check (handled = false);
create policy "admins manage messages" on public.contact_messages for all using (public.is_admin()) with check (public.is_admin());

create table if not exists public.newsletter_subscribers (
  email text primary key,
  created_at timestamptz not null default now()
);
alter table public.newsletter_subscribers enable row level security;
create policy "anyone can subscribe" on public.newsletter_subscribers for insert with check (true);
create policy "admins read subscribers" on public.newsletter_subscribers for select using (public.is_admin());

-- ------------------------------------------------------------------ storage
insert into storage.buckets (id, name, public)
values ('listing-images', 'listing-images', true)
on conflict (id) do nothing;

create policy "public read listing images" on storage.objects for select
  using (bucket_id = 'listing-images');
create policy "users upload to own folder" on storage.objects for insert
  with check (bucket_id = 'listing-images' and auth.uid()::text = (storage.foldername(name))[1]);
create policy "users delete own images" on storage.objects for delete
  using (bucket_id = 'listing-images' and auth.uid()::text = (storage.foldername(name))[1]);
