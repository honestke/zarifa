import "server-only";
import { randomUUID } from "crypto";
import type { SupabaseClient } from "@supabase/supabase-js";
import { DEFAULT_SETTINGS } from "../catalog";
import type { Category, Enquiry, Listing, ListingWithSeller, Profile, Report, SiteSettings } from "../types";
import type { Repo } from "./repo";
import { DEFAULT_PAGE_SIZE, slugify, sortListings } from "./query";

/* eslint-disable @typescript-eslint/no-explicit-any */
type Row = Record<string, any>;

/**
 * Every profile column except email. Emails are withheld from the public and
 * signed-in roles by column privileges (migration 0002), so "*" would be refused.
 */
export const PROFILE_COLUMNS =
  "id, role, display_name, seller_type, business_name, bio, avatar_url, phone, whatsapp, county, sub_county, town, verified, verification_requested, suspended, is_sample, created_at";

export const toProfile = (r: Row): Profile => ({
  id: r.id,
  email: r.email ?? "",
  role: r.role,
  displayName: r.display_name,
  sellerType: r.seller_type,
  businessName: r.business_name,
  bio: r.bio,
  avatarUrl: r.avatar_url,
  phone: r.phone,
  whatsapp: r.whatsapp,
  county: r.county,
  subCounty: r.sub_county,
  town: r.town,
  verified: r.verified,
  verificationRequested: r.verification_requested,
  suspended: r.suspended,
  isSample: r.is_sample,
  createdAt: r.created_at,
});

const toListing = (r: Row): Listing => ({
  id: r.id,
  slug: r.slug,
  sellerId: r.seller_id,
  title: r.title,
  categorySlug: r.category_slug,
  description: r.description,
  price: Number(r.price),
  unit: r.unit,
  quantity: Number(r.quantity),
  minOrder: r.min_order == null ? null : Number(r.min_order),
  images: r.images ?? [],
  county: r.county,
  subCounty: r.sub_county,
  town: r.town,
  locationDetail: r.location_detail,
  lat: r.lat,
  lng: r.lng,
  state: r.state,
  moderation: r.moderation,
  moderationNote: r.moderation_note,
  featured: r.featured,
  isSample: r.is_sample,
  views: r.views,
  createdAt: r.created_at,
  updatedAt: r.updated_at,
});

const withSeller = (r: Row): ListingWithSeller => ({
  ...toListing(r),
  seller: r.seller ? toProfile(r.seller) : null,
});

const listingRow = (i: Partial<Listing>) => {
  const map: Record<string, string> = {
    title: "title", categorySlug: "category_slug", description: "description", price: "price", unit: "unit",
    quantity: "quantity", minOrder: "min_order", images: "images", county: "county", subCounty: "sub_county",
    town: "town", locationDetail: "location_detail", lat: "lat", lng: "lng", state: "state",
    moderation: "moderation", moderationNote: "moderation_note", featured: "featured",
  };
  const out: Row = {};
  for (const [k, v] of Object.entries(i)) if (map[k] && v !== undefined) out[map[k]] = v;
  return out;
};

const profileRow = (p: Partial<Profile>) => {
  const map: Record<string, string> = {
    displayName: "display_name", sellerType: "seller_type", businessName: "business_name", bio: "bio",
    avatarUrl: "avatar_url", phone: "phone", whatsapp: "whatsapp", county: "county", subCounty: "sub_county",
    town: "town", role: "role", verified: "verified", suspended: "suspended", verificationRequested: "verification_requested",
  };
  const out: Row = {};
  for (const [k, v] of Object.entries(p)) if (map[k] && v !== undefined) out[map[k]] = v;
  return out;
};

const toEnquiry = (r: Row): Enquiry & { listingTitle: string | null } => ({
  id: r.id,
  listingId: r.listing_id,
  sellerId: r.seller_id,
  buyerId: r.buyer_id,
  name: r.name,
  phone: r.phone,
  email: r.email,
  message: r.message,
  quantity: r.quantity,
  kind: r.kind,
  status: r.status,
  createdAt: r.created_at,
  listingTitle: r.listing?.title ?? null,
});

function must<T>(res: { data: T | null; error: { message: string } | null }): NonNullable<T> & any {
  if (res.error) throw new Error(res.error.message);
  return (res.data ?? []) as NonNullable<T>;
}

const SELLER_JOIN = `*, seller:profiles!listings_seller_id_fkey(${PROFILE_COLUMNS})`;

export function supabaseRepo(sb: SupabaseClient): Repo {
  /** Admin-only email lookup (migration 0002). Before that migration runs, admins see no emails rather than an error. */
  async function adminEmails(args: { ids?: string[]; term?: string }): Promise<{ id: string; email: string }[]> {
    const { data, error } = await sb.rpc("admin_profile_emails", args);
    if (error) {
      console.error("[admin] email lookup unavailable; run supabase/migrations/0002_harden_access.sql:", error.message);
      return [];
    }
    return (data ?? []) as { id: string; email: string }[];
  }

  return {
    async searchListings(q) {
      const pageSize = q.pageSize ?? DEFAULT_PAGE_SIZE;
      const page = Math.max(1, q.page ?? 1);
      let qb = sb
        .from("listings")
        .select(SELLER_JOIN, { count: "exact" })
        .eq("moderation", "approved")
        .neq("state", "paused");
      if ((q.availability ?? "available") === "available") qb = qb.eq("state", "available");
      if (q.category) qb = qb.eq("category_slug", q.category);
      if (q.county) qb = qb.eq("county", q.county);
      if (q.subCounty) qb = qb.eq("sub_county", q.subCounty);
      if (q.town) qb = qb.ilike("town", `%${q.town}%`);
      if (q.minPrice != null) qb = qb.gte("price", q.minPrice);
      if (q.maxPrice != null) qb = qb.lte("price", q.maxPrice);
      if (q.sellerId) qb = qb.eq("seller_id", q.sellerId);
      if (q.featured) qb = qb.eq("featured", true);
      if (q.q?.trim()) {
        const terms = q.q.trim().split(/\s+/).map((t) => t.replace(/[^\p{L}\p{N}]/gu, "")).filter(Boolean);
        if (terms.length) qb = qb.textSearch("search", terms.map((t) => `${t}:*`).join(" & "), { config: "simple" });
      }
      if (q.sort === "nearest" && q.near) {
        // Distance sort happens in memory over the filtered set (bounded).
        const all = must(await qb.order("created_at", { ascending: false }).limit(500));
        const sorted = sortListings((all as Row[]).map(toListing), q);
        const byId = new Map((all as Row[]).map((r) => [r.id, r]));
        const slice = sorted.slice((page - 1) * pageSize, page * pageSize);
        return { items: slice.map((l) => withSeller(byId.get(l.id)!)), total: sorted.length, page, pageSize };
      }
      const col = q.sort === "price-asc" || q.sort === "price-desc" ? "price" : "created_at";
      const res = await qb
        .order(col, { ascending: q.sort === "price-asc" })
        .range((page - 1) * pageSize, page * pageSize - 1);
      return { items: must(res).map(withSeller), total: res.count ?? 0, page, pageSize };
    },
    async getListing(idOrSlug) {
      const isUuid = /^[0-9a-f-]{36}$/i.test(idOrSlug);
      const res = await sb.from("listings").select(SELLER_JOIN).eq(isUuid ? "id" : "slug", idOrSlug).maybeSingle();
      return res.data ? withSeller(res.data) : null;
    },
    async sellerListings(sellerId) {
      const rows = must(await sb.from("listings").select("*").eq("seller_id", sellerId).order("created_at", { ascending: false }));
      return rows.map(toListing);
    },
    async adminListings({ moderation = "all", q }) {
      let qb = sb.from("listings").select(SELLER_JOIN).order("created_at", { ascending: false }).limit(500);
      if (moderation !== "all") qb = qb.eq("moderation", moderation);
      if (q) qb = qb.or(`title.ilike.%${q.replace(/[,()]/g, "")}%,county.ilike.%${q.replace(/[,()]/g, "")}%`);
      return must(await qb).map(withSeller);
    },
    async createListing(sellerId, input, moderation) {
      const id = randomUUID();
      const row = { ...listingRow(input), id, seller_id: sellerId, slug: `${slugify(input.title)}-${id.slice(0, 8)}`, moderation };
      return toListing(must(await sb.from("listings").insert(row).select().single()));
    },
    async updateListing(id, patch, opts) {
      const row = listingRow(patch);
      if (opts?.resetModeration) row.moderation = "pending";
      return toListing(must(await sb.from("listings").update(row).eq("id", id).select().single()));
    },
    async setListingAdmin(id, patch) {
      must(await sb.from("listings").update(listingRow(patch)).eq("id", id));
    },
    async deleteListing(id) {
      must(await sb.from("listings").delete().eq("id", id));
    },
    async incrementViews(id) {
      await sb.rpc("increment_listing_views", { listing: id });
    },
    async listingCounts() {
      const rows = must(
        await sb.from("listings").select("category_slug, county").eq("moderation", "approved").eq("state", "available").limit(5000),
      ) as Row[];
      const byCategory: Record<string, number> = {};
      const byCounty: Record<string, number> = {};
      for (const r of rows) {
        byCategory[r.category_slug] = (byCategory[r.category_slug] ?? 0) + 1;
        byCounty[r.county] = (byCounty[r.county] ?? 0) + 1;
      }
      return { byCategory, byCounty };
    },

    async emailFor(id) {
      // Needs the service role: emails are never readable with the public key.
      const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
      if (!key) return null;
      const { createClient } = await import("@supabase/supabase-js");
      const admin = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, key, { auth: { persistSession: false } });
      const { data } = await admin.auth.admin.getUserById(id);
      return data.user?.email ?? null;
    },
    async getProfile(id) {
      const res = await sb.from("profiles").select(PROFILE_COLUMNS).eq("id", id).maybeSingle();
      return res.data ? toProfile(res.data) : null;
    },
    async updateProfile(id, patch) {
      return toProfile(must(await sb.from("profiles").update(profileRow(patch)).eq("id", id).select(PROFILE_COLUMNS).single()));
    },
    async listProfiles(filter = {}) {
      // Only admins list profiles; their emails come from an admin-only function.
      let qb = sb.from("profiles").select(PROFILE_COLUMNS).order("created_at", { ascending: false }).limit(1000);
      if (filter.role) qb = qb.eq("role", filter.role);
      if (filter.verification) qb = qb.eq("verification_requested", true).eq("verified", false);
      if (filter.q) {
        const t = filter.q.replace(/[^\p{L}\p{N} @._+-]/gu, "").slice(0, 80);
        const ids = (await adminEmails({ term: t })).map((r) => r.id).join(",");
        qb = qb.or(`display_name.ilike.%${t}%,county.ilike.%${t}%${ids ? `,id.in.(${ids})` : ""}`);
      }
      const profiles = must(await qb).map(toProfile) as Profile[];
      if (!profiles.length) return profiles;
      const emails = await adminEmails({ ids: profiles.map((p) => p.id) });
      const byId = new Map(emails.map((e) => [e.id, e.email]));
      return profiles.map((p) => ({ ...p, email: byId.get(p.id) ?? "" }));
    },
    async setProfileAdmin(id, patch) {
      must(await sb.from("profiles").update(profileRow(patch)).eq("id", id));
    },
    async featuredSellers(limit) {
      const rows = must(
        await sb.from("listings").select("seller_id").eq("moderation", "approved").neq("state", "paused").limit(5000),
      ) as Row[];
      const counts = new Map<string, number>();
      for (const r of rows) counts.set(r.seller_id, (counts.get(r.seller_id) ?? 0) + 1);
      if (!counts.size) return [];
      const profiles: Profile[] = must(
        await sb.from("profiles").select(PROFILE_COLUMNS).in("id", [...counts.keys()]).eq("suspended", false),
      ).map(toProfile);
      return profiles
        .map((p) => ({ ...p, listingCount: counts.get(p.id) ?? 0 }))
        .sort((a, b) => Number(b.verified) - Number(a.verified) || b.listingCount - a.listingCount)
        .slice(0, limit);
    },

    async listCategories(includeInactive) {
      let qb = sb.from("categories").select("*").order("sort_order");
      if (!includeInactive) qb = qb.eq("active", true);
      return must(await qb).map(
        (r: Row): Category => ({ slug: r.slug, name: r.name, description: r.description, image: r.image, sortOrder: r.sort_order, active: r.active }),
      );
    },
    async upsertCategory(c) {
      must(await sb.from("categories").upsert({ slug: c.slug, name: c.name, description: c.description, image: c.image, sort_order: c.sortOrder, active: c.active }));
    },
    async deleteCategory(slug) {
      must(await sb.from("categories").delete().eq("slug", slug));
    },

    async createEnquiry(e) {
      const enq: Enquiry = { ...e, id: randomUUID(), status: "new", createdAt: new Date().toISOString() };
      // No .select(): anonymous senders may insert but not read back.
      must(
        await sb.from("enquiries").insert({
          id: enq.id, listing_id: e.listingId, seller_id: e.sellerId, buyer_id: e.buyerId, name: e.name,
          phone: e.phone, email: e.email, message: e.message, quantity: e.quantity, kind: e.kind,
        }),
      );
      return enq;
    },
    async sellerEnquiries(sellerId) {
      return must(
        await sb.from("enquiries").select("*, listing:listings(title)").eq("seller_id", sellerId).order("created_at", { ascending: false }),
      ).map(toEnquiry);
    },
    async buyerEnquiries(buyerId) {
      return must(
        await sb.from("enquiries").select("*, listing:listings(title)").eq("buyer_id", buyerId).order("created_at", { ascending: false }),
      ).map(toEnquiry);
    },
    async allEnquiries() {
      return must(
        await sb.from("enquiries").select("*, listing:listings(title)").order("created_at", { ascending: false }).limit(1000),
      ).map(toEnquiry);
    },
    async setEnquiryStatus(id, status) {
      must(await sb.from("enquiries").update({ status }).eq("id", id));
    },
    async getEnquiry(id) {
      const res = await sb.from("enquiries").select("*").eq("id", id).maybeSingle();
      return res.data ? toEnquiry(res.data) : null;
    },

    async createReport(r) {
      must(await sb.from("reports").insert({ listing_id: r.listingId, reporter_id: r.reporterId, reason: r.reason, details: r.details }));
    },
    async listReports() {
      return must(
        await sb.from("reports").select("*, listing:listings(title, slug)").order("created_at", { ascending: false }),
      ).map(
        (r: Row): Report & { listingTitle: string | null; listingSlug: string | null } => ({
          id: r.id, listingId: r.listing_id, reporterId: r.reporter_id, reason: r.reason, details: r.details,
          status: r.status, createdAt: r.created_at, listingTitle: r.listing?.title ?? null, listingSlug: r.listing?.slug ?? null,
        }),
      );
    },
    async setReportStatus(id, status) {
      must(await sb.from("reports").update({ status }).eq("id", id));
    },

    async getSettings() {
      const res = await sb.from("site_settings").select("value").eq("key", "settings").maybeSingle();
      const v = (res.data?.value ?? {}) as Partial<SiteSettings>;
      return { ...DEFAULT_SETTINGS, ...v };
    },
    async updateSettings(s) {
      must(await sb.from("site_settings").upsert({ key: "settings", value: s }));
    },
    async createContactMessage(m) {
      must(await sb.from("contact_messages").insert(m));
    },
    async listContactMessages() {
      return must(await sb.from("contact_messages").select("*").order("created_at", { ascending: false })).map((r: Row) => ({
        id: r.id, name: r.name, email: r.email, phone: r.phone, subject: r.subject, message: r.message,
        createdAt: r.created_at, handled: r.handled,
      }));
    },
    async setContactHandled(id, handled) {
      must(await sb.from("contact_messages").update({ handled }).eq("id", id));
    },
    async subscribe(email) {
      const res = await sb.from("newsletter_subscribers").insert({ email });
      if (res.error && res.error.code !== "23505") throw new Error(res.error.message);
    },
    async listSubscribers() {
      return must(await sb.from("newsletter_subscribers").select("*").order("created_at", { ascending: false })).map((r: Row) => ({
        email: r.email, createdAt: r.created_at,
      }));
    },
    async stats() {
      const count = async (table: string, f?: (q: any) => any) => {
        let qb = sb.from(table).select("*", { count: "exact", head: true });
        if (f) qb = f(qb);
        return (await qb).count ?? 0;
      };
      const [users, sellers, activeListings, pendingListings, openReports, enquiries, newMessages, subscribers] = await Promise.all([
        count("profiles", (q) => q.eq("is_sample", false)),
        count("profiles", (q) => q.eq("role", "seller")),
        count("listings", (q) => q.eq("moderation", "approved").eq("state", "available")),
        count("listings", (q) => q.eq("moderation", "pending")),
        count("reports", (q) => q.eq("status", "open")),
        count("enquiries"),
        count("contact_messages", (q) => q.eq("handled", false)),
        count("newsletter_subscribers"),
      ]);
      return { users, sellers, activeListings, pendingListings, openReports, enquiries, newMessages, subscribers };
    },
  };
}
