# Changelog

## 2026-12-21: Security hardening

- **Next.js 16.2.12 → 16.5.3**, fixing critical published advisories, including remote code execution in image optimisation (AVIF/SVG) and cache poisoning.
- **User emails are no longer readable with the public Supabase key.** Before this, anyone could list every user's email through the API. Admins now read emails through an admin-only function.
- **Sellers could self-approve listings on a fresh install** (before the settings row existed). Review is now required unless an admin explicitly turns it off.
- **Listing view counts now increase.** The listing guard used to reset them on every update.
- Enquiries can only be sent to the listing's own seller and in the sender's own name. Sellers can change only an enquiry's status.
- Reports cannot be filed under another user's name. The newsletter rejects invalid addresses.
- Rate limits on sign-in (per address and per account), sign-up, enquiries, contact, reports and the newsletter.
- Security headers: CSP, HSTS, X-Frame-Options, nosniff, Referrer-Policy, Permissions-Policy.
- Accented product names now make clean URL slugs.
- Tests:
  - 66 tests, including 21 that run the real migrations to check database access rules;
  - a production smoke test;
  - CI with lint, typecheck, `npm audit` and a Docker image check;
  - Dependabot.

## 2026-12-15: First release

- Corporate site, agricultural marketplace, seller and admin dashboards, Supabase backend, Leaflet maps.
