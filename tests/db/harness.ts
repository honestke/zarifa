import { readFileSync } from "fs";
import path from "path";
import { PGlite, type Transaction } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";

/**
 * Runs the real Supabase migrations in an in-process Postgres (PGlite) on top of
 * a minimal stand-in for Supabase's auth and storage schemas and its roles, so
 * row-level security and column privileges are tested exactly as written.
 */
const SUPABASE_STUB = `
create role anon nologin;
create role authenticated nologin;
create role service_role nologin bypassrls;
grant anon, authenticated, service_role to postgres;

create schema auth;
create table auth.users (id uuid primary key, email text, raw_user_meta_data jsonb not null default '{}');
create function auth.uid() returns uuid language sql stable as
  $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
create function auth.role() returns text language sql stable as
  $$ select nullif(current_setting('request.jwt.claim.role', true), '') $$;

create schema storage;
create table storage.buckets (id text primary key, name text not null, public boolean not null default false);
create table storage.objects (id uuid primary key default gen_random_uuid(), bucket_id text, name text);
create function storage.foldername(name text) returns text[] language sql immutable as
  $$ select (string_to_array(name, '/'))[1:array_length(string_to_array(name, '/'), 1) - 1] $$;
alter table storage.objects enable row level security;

grant usage on schema public, auth, storage to anon, authenticated, service_role;
grant all on all tables in schema storage to anon, authenticated, service_role;
-- Supabase's defaults: the API roles may use every new table; RLS decides rows.
alter default privileges in schema public grant all on tables to anon, authenticated, service_role;
alter default privileges in schema public grant all on functions to anon, authenticated, service_role;
`;

export type Who = { role: "anon" } | { role: "authenticated"; id: string } | { role: "service_role" };
export const anon: Who = { role: "anon" };
export const user = (id: string): Who => ({ role: "authenticated", id });

export async function createDb() {
  const db = await PGlite.create({ extensions: { pgcrypto } });
  await db.exec(SUPABASE_STUB);
  const dir = path.join(__dirname, "..", "..", "supabase", "migrations");
  for (const f of ["0001_init.sql", "0002_harden_access.sql"]) {
    await db.exec(readFileSync(path.join(dir, f), "utf8"));
  }
  return db;
}

/** Runs fn as an API caller, the way PostgREST does: role plus JWT claims. */
export async function as<T>(db: PGlite, who: Who, fn: (tx: Transaction) => Promise<T>): Promise<T> {
  return db.transaction(async (tx) => {
    await tx.query(`select set_config('request.jwt.claim.role', $1, true), set_config('request.jwt.claim.sub', $2, true)`, [
      who.role,
      who.role === "authenticated" ? who.id : "",
    ]);
    await tx.exec(`set local role ${who.role}`);
    return fn(tx);
  });
}

let n = 0;
/** Creates an auth user (the trigger makes the profile); optionally promotes it as the service role. */
export async function createUser(db: PGlite, opts: { role?: "buyer" | "seller" | "admin"; email?: string } = {}) {
  const id = crypto.randomUUID();
  const email = opts.email ?? `user${++n}@example.test`;
  const metaRole = opts.role === "seller" ? "seller" : "buyer";
  await db.query(`insert into auth.users (id, email, raw_user_meta_data) values ($1, $2, $3)`, [
    id,
    email,
    JSON.stringify({ display_name: `User ${n}`, role: metaRole, seller_type: metaRole === "seller" ? "individual" : "" }),
  ]);
  if (opts.role === "admin") {
    await as(db, { role: "service_role" }, (tx) => tx.query(`update public.profiles set role = 'admin' where id = $1`, [id]));
  }
  return { id, email };
}

export async function seedCategory(db: PGlite) {
  await db.exec(`insert into public.categories (slug, name) values ('maize', 'Maize') on conflict do nothing`);
}

/** Inserts an approved listing directly (as the database owner). */
export async function approvedListing(db: PGlite, sellerId: string, slug = `l-${crypto.randomUUID()}`) {
  const res = await as(db, { role: "service_role" }, (tx) =>
    tx.query<{ id: string }>(
      `insert into public.listings (slug, seller_id, title, category_slug, price, unit, quantity, county, lat, lng, moderation)
       values ($1, $2, 'Dry maize', 'maize', 4200, 'bag', 30, 'Nakuru', -0.3031, 36.0800, 'approved') returning id`,
      [slug, sellerId],
    ),
  );
  return res.rows[0].id;
}
