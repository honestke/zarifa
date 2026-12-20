-- Tightens what the public (anon) key and signed-in users can read and write.
-- Safe to run more than once.

-- ------------------------------------------------- profiles: hide emails
-- Profiles are public (seller pages), but row-level security cannot hide a
-- column, so email is withheld with column privileges instead. Admins read
-- emails through admin_profile_emails(); the server reads a seller's email for
-- notifications with the service role.
revoke select on public.profiles from anon, authenticated;
grant select (
  id, role, display_name, seller_type, business_name, bio, avatar_url, phone, whatsapp,
  county, sub_county, town, verified, verification_requested, suspended, is_sample, created_at
) on public.profiles to anon, authenticated;

-- Admin-only email lookup: by ids, or the ids whose email contains a term.
create or replace function public.admin_profile_emails(ids uuid[] default null, term text default null)
returns table (id uuid, email text)
language plpgsql stable security definer set search_path = public as $$
begin
  if not public.is_admin() then
    raise exception 'admins only' using errcode = '42501';
  end if;
  return query
    select p.id, p.email from public.profiles p
    where (ids is null or p.id = any(ids))
      and (term is null or p.email ilike '%' || replace(replace(term, '%', ''), '_', '') || '%')
    limit 1000;
end $$;
revoke all on function public.admin_profile_emails(uuid[], text) from public, anon;
grant execute on function public.admin_profile_emails(uuid[], text) to authenticated;

-- Users may not rewrite the bookkeeping fields of their own profile either.
create or replace function public.guard_profile_update() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if not (public.is_admin() or coalesce(auth.role(), '') = 'service_role') then
    if new.role <> old.role and not (old.role = 'buyer' and new.role = 'seller') then
      raise exception 'not allowed to change role';
    end if;
    new.id := old.id;
    new.verified := old.verified;
    new.suspended := old.suspended;
    new.email := old.email;
    new.is_sample := old.is_sample;
    new.created_at := old.created_at;
  end if;
  return new;
end $$;

drop policy if exists "users update own profile" on public.profiles;
create policy "users update own profile" on public.profiles for update
  using (auth.uid() = id) with check (auth.uid() = id);

-- ------------------------------------------------ enquiries: no spoofing
-- An enquiry about a listing goes to that listing's seller and nobody else;
-- a general enquiry (no listing) goes to the Zarifa team only.
drop policy if exists "anyone can send an enquiry" on public.enquiries;
create policy "anyone can send an enquiry" on public.enquiries for insert
  with check (
    status = 'new'
    and (buyer_id is null or buyer_id = auth.uid())
    and (
      (listing_id is null and seller_id is null)
      or seller_id = (select l.seller_id from public.listings l where l.id = listing_id)
    )
  );

-- Sellers change the status of an enquiry, never what the buyer wrote.
revoke update on public.enquiries from anon, authenticated;
grant update (status) on public.enquiries to authenticated;
drop policy if exists "sellers update enquiry status" on public.enquiries;
create policy "sellers update enquiry status" on public.enquiries for update
  using (seller_id = auth.uid() or public.is_admin())
  with check (seller_id = auth.uid() or public.is_admin());

-- -------------------------------------------- reports: no forged reporter
drop policy if exists "anyone can report" on public.reports;
create policy "anyone can report" on public.reports for insert
  with check (status = 'open' and (reporter_id is null or reporter_id = auth.uid()));

-- ---------------------------------------- listings: owners keep ownership
drop policy if exists "sellers update own listings" on public.listings;
create policy "sellers update own listings" on public.listings for update
  using (seller_id = auth.uid()) with check (seller_id = auth.uid());

-- ------------------------------------------ newsletter: sane addresses only
drop policy if exists "anyone can subscribe" on public.newsletter_subscribers;
create policy "anyone can subscribe" on public.newsletter_subscribers for insert
  with check (char_length(email) <= 254 and email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$');

-- ------------------------------------------- listings: write guard fixes
-- 1. Review is required unless the settings row exists and explicitly turns it
--    off; before, a fresh install with no settings let sellers self-approve.
-- 2. The guard now runs as the caller (security invoker), so it can tell an API
--    request (anon/authenticated) from trusted database code such as
--    increment_listing_views, whose view counts it used to throw away.
create or replace function public.guard_listing_write() returns trigger
language plpgsql security invoker set search_path = public as $$
declare
  restricted boolean := current_user in ('anon', 'authenticated') and not public.is_admin();
  approval_required boolean;
begin
  new.lat := round(new.lat::numeric, 2);
  new.lng := round(new.lng::numeric, 2);
  new.updated_at := now();
  if restricted then
    if tg_op = 'INSERT' then
      new.featured := false;
      new.is_sample := false;
      new.views := 0;
      select coalesce((value->'moderation'->>'requireApproval')::boolean, true) into approval_required
        from public.site_settings where key = 'settings';
      if new.moderation <> 'approved' or coalesce(approval_required, true) then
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

-- --------------------------------------------- function hygiene
-- The view counter is the only definer function the public may call directly.
revoke all on function public.increment_listing_views(uuid) from public;
grant execute on function public.increment_listing_views(uuid) to anon, authenticated;
