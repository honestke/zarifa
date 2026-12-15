# Zarifa

Zarifa's website and business platform. The first live division is the **Zarifa Agricultural Marketplace**, which links buyers with farmers, suppliers and agribusinesses across Kenya's 47 counties. Zarifa connects buyers and sellers; it does not hold stock.

Built with Next.js 16 (App Router, Turbopack), React 19, Tailwind CSS v4, Supabase and Leaflet/OpenStreetMap.

## What's included

- **Corporate site:** home, about, divisions (Agri Marketplace, Agri Engineering & Solutions, placeholder for future divisions), services, insights (hidden until switched on), contact, marketplace rules.
- **Marketplace:** search, category, county / sub-county / town, price and availability filters, sorting, a map view, "near me" (uses the browser's location or a chosen county), product pages, seller profiles and favourites saved on the device (no account needed).
- **Enquiries:** WhatsApp with a pre-filled message, phone, and an on-site enquiry form. The seller gets a dashboard notification and, if email is set up, an email.
- **Seller dashboard:** individual or business profile, logo or avatar, approximate location pin, listings with up to 6 photos (resized in the browser before upload), edit / pause / mark sold / delete, enquiry inbox with statuses, view counts.
- **Admin dashboard:** approve, reject or remove listings, mark featured, manage users and seller verification, categories, reports, enquiries and contact messages. Contact details, social links, homepage text, modules, divisions, testimonials and market updates are all edited from the admin dashboard. No contact details are hard-coded.
- **Trust and privacy:** sellers' home addresses are never shown, only county, sub-county, town and a map point rounded to about 1 km. New listings are reviewed before they go public (you can turn this off), and buyers can report a listing.
- **Sample data:** 20 listings from 8 sellers, all labelled "Sample listing". Contact options are turned off on them and none is shown as verified. Remove them from **Admin → Content** before launch.
- **Payments:** `src/lib/payments.ts` has an interface ready for M-Pesa. No payment features are shown until `MPESA_ENABLED=true` and a real gateway is connected and tested.

## Running locally

```bash
npm install
npm run dev
```

Open http://localhost:3000. Without Supabase keys the app uses a **local JSON backend** in `.data/`: accounts, listings and uploads are stored on disk and sample data loads automatically. This backend is for development only.

To make an account an admin, register it on the site and then run:

```bash
npm run make-admin -- you@example.com
```

## Going to production with Supabase

1. Create a project at https://supabase.com.
2. Open **SQL Editor** and run `supabase/migrations/0001_init.sql`. This creates the tables, row-level security, triggers and the `listing-images` storage bucket.
3. Under **Authentication → URL configuration**, set the Site URL to your domain. You can decide whether email confirmation is required.
4. Copy `.env.example` to `.env.local` (or to your host's environment settings) and fill in:
   - `NEXT_PUBLIC_SITE_URL`: your public URL
   - `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`: kept on the server only, used for admin promotion and seeding
5. Deploy (for example on Vercel), register your own account and run `npm run make-admin -- you@example.com` with the same env vars.
6. In **Admin → Content**, click **Load default data** to create the categories and default settings. You can include the sample listings or leave them out.
7. In **Admin → Content**, fill in Zarifa's real contact details, social links and homepage text.

### Email notifications (optional)

Set `RESEND_API_KEY` and `NOTIFY_FROM_EMAIL` (a sender on a domain you have verified with Resend). Without them, notifications only appear in the seller and admin dashboards.

## Project layout

```
src/app/(site)/       pages (public site, marketplace, dashboard, admin)
src/app/actions/      server actions (auth, listings, enquiries, account, admin)
src/components/       UI, forms, map and marketplace components
src/lib/db/           repository interface + local and Supabase implementations
src/lib/kenya.ts      47 counties, sub-counties and coordinates
src/lib/catalog.ts    categories, units, divisions, default settings
supabase/migrations/  database schema
```
