# Threat model

**What we protect:**
- Buyers' and sellers' personal details: emails, phone numbers and where they farm.
- The marketplace's trustworthiness: only reviewed listings go public, and enquiries reach the right person.
- Admin control of the site.

**Who could attack:**
- Anonymous visitors, who hold the public Supabase anon key: it ships to every browser and is not a secret.
- Signed-in buyers and sellers who try to go beyond their role.
- Bots that spam forms.
- Attackers who target the web framework itself.

The key assumption is that **anyone can call the Supabase API directly** with the anon key, bypassing the
website. So every rule lives in the database, and each one is tested there.

| # | Threat | Mitigation | Test |
|---|---|---|---|
| T1 | Harvest every user's email through the public API | Column privileges hide `email`; admin-only function | `profiles › nobody can read emails`, `emails are available to admins only` |
| T2 | Emails leak through listing data sent to the browser | Seller objects carry no email; notifications look it up server-side | smoke: `listing API returns sellers without emails` |
| T3 | User makes themselves admin or verified | Profile guard trigger | `a user cannot make themselves admin, verified…` |
| T4 | Seller publishes without review, including on a fresh install with no settings row | Listing guard defaults to review required | `a seller's new listing waits for review…` |
| T5 | Seller approves, features, re-assigns or revives a removed listing | Listing guard; `with check` on update | `a seller cannot approve, feature or give away…`, `…removed listing` |
| T6 | Seller edits another seller's listing | RLS owner check | `other sellers cannot edit or delete a listing` |
| T7 | Pending or rejected listings seen by the public | Select policy | `pending listings are visible to the owner and admins only` |
| T8 | Enquiry spam sent to any seller, or in another buyer's name | Insert policy ties the seller to the listing and the buyer to the caller | `cannot be sent to a seller who does not own the listing…` |
| T9 | Seller tampers with what a buyer wrote | Update allowed on `status` only | `sellers can change the status but not what the buyer wrote` |
| T10 | Reports filed under another user's name | Insert policy | `reports cannot be filed in someone else's name` |
| T11 | Uploads into another user's folder, or HTML/SVG disguised as a photo | Storage policy; magic-byte check; sandbox CSP | `users upload only into their own folder`, `uploads.test.ts`, smoke |
| T12 | Password guessing and form spam | Rate limits per address and per account; honeypot | `rate-limit.test.ts` |
| T13 | Open redirect after login (phishing) | `safeNext` | `site.test.ts` |
| T14 | Clickjacking, injected scripts loading outside code, MIME sniffing | CSP, X-Frame-Options, nosniff | smoke header checks |
| T15 | Exact farm locations exposed | Coordinates rounded in the database | `…has rounded coordinates` |
| T16 | Known framework vulnerabilities (Next.js 16.2 had critical RCE advisories) | Upgraded to 16.5.3; `npm audit` gate and Dependabot | CI `check` job |

## Residual risks

- **Inline scripts are allowed.** The CSP permits `'unsafe-inline'` scripts because Next.js's static pages need them. Nonces would force every page to render on demand. React escapes all user content. The one raw-HTML block is the product JSON-LD, which escapes `<`.
- **Rate limits are kept in memory per server instance.** Supabase Auth's own limits back up sign-in. Use the host's firewall for volumetric attacks.
- **Sellers' phone numbers are public by design.** Buyers contact them directly. A buyer's profile phone number is also readable. Only sellers enter one today.
- **The local JSON backend is for demos.** It is not built for production traffic.
