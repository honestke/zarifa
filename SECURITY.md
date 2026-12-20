# Security

## Reporting a vulnerability

Please use a private GitHub security advisory ("Report a vulnerability") rather than a public
issue. Expect a reply within 3 working days.

## How Zarifa protects its users

| Area | Control | Where |
|---|---|---|
| Authorisation | Row-level security on every table; the database enforces who can read and write, not just the pages | `supabase/migrations` |
| Personal data | User emails cannot be read with the public key (column privileges). Admins read them through an admin-only function; the server uses the service role only to email a seller | `0002_harden_access.sql`, `emailFor` |
| Location privacy | Seller map points rounded to about 1 km in the database trigger; only county, sub-county and town are shown | `guard_listing_write`, `kenya.ts` |
| Moderation | New listings wait for review unless an admin turns review off; sellers cannot approve, feature, re-assign or revive removed listings | `guard_listing_write` |
| Accounts | Users cannot make themselves admin or verified, or edit others' profiles; suspended sellers' listings disappear | `guard_profile_update`, policies |
| Enquiries | Delivered only to the listing's own seller; senders cannot impersonate a buyer; sellers can change the status only, never the buyer's message | policies in `0002` |
| Abuse | Rate limits per address on sign-in (and per account), sign-up, enquiries, contact, reports and newsletter; honeypot fields against bots | `rate-limit.ts`, actions |
| Uploads | Type detected from the file's bytes (JPEG/PNG/WebP only), 5 MB and 6-photo limits, random file names, per-user storage folders; served with a sandboxing CSP | `uploads.ts`, storage policies |
| Redirects | Post-login redirects accept same-site paths only | `safeNext` |
| Browser | CSP (no framing, no plugins, scripts and connections limited to the site and Supabase), HSTS, nosniff, strict Referrer-Policy, Permissions-Policy allowing location only | `next.config.ts` |
| Sessions | Supabase Auth cookies; the local demo backend signs sessions with HMAC-SHA256, compares in constant time and hashes passwords with scrypt | `auth.ts` |
| Secrets | The service-role key is server-only and never sent to the browser; `.env*` files are never committed | `.gitignore` |
| Supply chain | `npm audit` and Dependabot in CI; a non-root container image | CI, `Dockerfile` |

Each rule above has a test. The database rules are tested by running the real migrations in Postgres
(`tests/db/access.test.ts`), and the browser headers and redirects by `scripts/smoke.mjs`. See
[docs/threat-model.md](docs/threat-model.md).

## Before going live

1. Run both migrations, `0001_init.sql` and `0002_harden_access.sql`, in that order.
2. Turn on email confirmation and leaked-password protection in Supabase Auth.
3. Keep `SUPABASE_SERVICE_ROLE_KEY` in the host's encrypted environment settings only.
4. Remove the sample listings in Admin → Content.
