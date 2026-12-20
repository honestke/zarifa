import "server-only";
import { promises as fs } from "fs";
import path from "path";
import { randomUUID } from "crypto";
import { DEFAULT_CATEGORIES, DEFAULT_SETTINGS } from "../catalog";
import { SAMPLE_LISTINGS, SAMPLE_PROFILES } from "../sample-data";
import type { Category, Enquiry, Listing, Profile, Report, SiteSettings } from "../types";
import type { ContactMessage, Repo } from "./repo";
import { filterListings, isPublic, slugify } from "./query";

/**
 * JSON-file backend for local development and demos without Supabase.
 * Data lives in .data/db.json (git-ignored). Not intended for production:
 * serverless hosts have no persistent disk.
 */
export type LocalUser = { id: string; email: string; passwordHash: string; salt: string };

type DB = {
  users: LocalUser[];
  profiles: Profile[];
  listings: Listing[];
  categories: Category[];
  enquiries: Enquiry[];
  reports: Report[];
  settings: SiteSettings;
  messages: ContactMessage[];
  subscribers: { email: string; createdAt: string }[];
};

// On Vercel the project folder is read-only; only /tmp is writable (and temporary).
export const DATA_DIR = process.env.VERCEL ? path.join("/tmp", "zarifa-data") : path.join(process.cwd(), ".data");
const FILE = path.join(DATA_DIR, "db.json");

const g = globalThis as unknown as { __zarifaDb?: DB; __zarifaWrite?: Promise<void>; __zarifaMtime?: number };

export async function loadDb(): Promise<DB> {
  if (g.__zarifaDb) {
    // Pick up edits made outside the server (e.g. npm run make-admin).
    const mtime = await fs.stat(FILE).then((s) => s.mtimeMs, () => 0);
    if (!mtime || mtime === g.__zarifaMtime) return g.__zarifaDb;
    await g.__zarifaWrite;
    const again = await fs.stat(FILE).then((s) => s.mtimeMs, () => 0);
    if (again === g.__zarifaMtime) return g.__zarifaDb;
    g.__zarifaDb = undefined;
  }
  try {
    g.__zarifaDb = JSON.parse(await fs.readFile(FILE, "utf8")) as DB;
    g.__zarifaDb.settings = { ...DEFAULT_SETTINGS, ...g.__zarifaDb.settings };
    g.__zarifaMtime = (await fs.stat(FILE)).mtimeMs;
  } catch {
    g.__zarifaDb = {
      users: [],
      profiles: structuredClone(SAMPLE_PROFILES),
      listings: structuredClone(SAMPLE_LISTINGS),
      categories: structuredClone(DEFAULT_CATEGORIES),
      enquiries: [],
      reports: [],
      settings: structuredClone(DEFAULT_SETTINGS),
      messages: [],
      subscribers: [],
    };
    await saveDb();
  }
  return g.__zarifaDb;
}

export async function saveDb() {
  const db = g.__zarifaDb;
  if (!db) return;
  // Serialise writes so concurrent requests never interleave.
  g.__zarifaWrite = (g.__zarifaWrite ?? Promise.resolve()).then(async () => {
    await fs.mkdir(DATA_DIR, { recursive: true });
    const tmp = FILE + ".tmp";
    await fs.writeFile(tmp, JSON.stringify(db, null, 1));
    await fs.rename(tmp, FILE);
    g.__zarifaMtime = (await fs.stat(FILE)).mtimeMs;
  });
  await g.__zarifaWrite;
}

const now = () => new Date().toISOString();

function withSeller(db: DB, l: Listing) {
  const seller = db.profiles.find((p) => p.id === l.sellerId);
  // Listings reach the browser (cards, map): never include the seller's email.
  return { ...l, seller: seller ? { ...seller, email: "" } : null };
}

function titleFor(db: DB, listingId: string | null) {
  return db.listings.find((l) => l.id === listingId)?.title ?? null;
}

export const localRepo: Repo = {
  async searchListings(q) {
    const db = await loadDb();
    const suspended = new Set(db.profiles.filter((p) => p.suspended).map((p) => p.id));
    const res = filterListings(db.listings.filter((l) => !suspended.has(l.sellerId)), q);
    return { ...res, items: res.items.map((l) => withSeller(db, l)) };
  },
  async getListing(idOrSlug) {
    const db = await loadDb();
    const l = db.listings.find((x) => x.id === idOrSlug || x.slug === idOrSlug);
    return l ? withSeller(db, l) : null;
  },
  async sellerListings(sellerId) {
    const db = await loadDb();
    return db.listings.filter((l) => l.sellerId === sellerId).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  },
  async adminListings({ moderation = "all", q }) {
    const db = await loadDb();
    const t = q?.toLowerCase();
    return db.listings
      .filter((l) => moderation === "all" || l.moderation === moderation)
      .filter((l) => !t || l.title.toLowerCase().includes(t) || l.county.toLowerCase().includes(t))
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .map((l) => withSeller(db, l));
  },
  async createListing(sellerId, input, moderation) {
    const db = await loadDb();
    const id = randomUUID();
    const l: Listing = {
      ...input,
      id,
      slug: `${slugify(input.title)}-${id.slice(0, 8)}`,
      sellerId,
      moderation,
      moderationNote: null,
      featured: false,
      isSample: false,
      views: 0,
      createdAt: now(),
      updatedAt: now(),
    };
    db.listings.push(l);
    await saveDb();
    return l;
  },
  async updateListing(id, patch, opts) {
    const db = await loadDb();
    const l = db.listings.find((x) => x.id === id);
    if (!l) throw new Error("Listing not found");
    Object.assign(l, patch, { updatedAt: now() });
    if (opts?.resetModeration) l.moderation = "pending";
    await saveDb();
    return l;
  },
  async setListingAdmin(id, patch) {
    const db = await loadDb();
    const l = db.listings.find((x) => x.id === id);
    if (!l) throw new Error("Listing not found");
    Object.assign(l, patch, { updatedAt: now() });
    await saveDb();
  },
  async deleteListing(id) {
    const db = await loadDb();
    db.listings = db.listings.filter((l) => l.id !== id);
    await saveDb();
  },
  async incrementViews(id) {
    const db = await loadDb();
    const l = db.listings.find((x) => x.id === id);
    if (l) {
      l.views++;
      await saveDb();
    }
  },
  async listingCounts() {
    const db = await loadDb();
    const byCategory: Record<string, number> = {};
    const byCounty: Record<string, number> = {};
    for (const l of db.listings) {
      if (!isPublic(l) || l.state !== "available") continue;
      byCategory[l.categorySlug] = (byCategory[l.categorySlug] ?? 0) + 1;
      byCounty[l.county] = (byCounty[l.county] ?? 0) + 1;
    }
    return { byCategory, byCounty };
  },

  async emailFor(id) {
    const db = await loadDb();
    return db.profiles.find((p) => p.id === id)?.email ?? null;
  },
  async getProfile(id) {
    const db = await loadDb();
    return db.profiles.find((p) => p.id === id) ?? null;
  },
  async updateProfile(id, patch) {
    const db = await loadDb();
    const p = db.profiles.find((x) => x.id === id);
    if (!p) throw new Error("Profile not found");
    Object.assign(p, patch);
    await saveDb();
    return p;
  },
  async listProfiles(filter = {}) {
    const db = await loadDb();
    const t = filter.q?.toLowerCase();
    return db.profiles
      .filter((p) => !filter.role || p.role === filter.role)
      .filter((p) => !filter.verification || (p.verificationRequested && !p.verified))
      .filter((p) => !t || `${p.displayName} ${p.email} ${p.county ?? ""}`.toLowerCase().includes(t))
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  },
  async setProfileAdmin(id, patch) {
    const db = await loadDb();
    const p = db.profiles.find((x) => x.id === id);
    if (!p) throw new Error("Profile not found");
    Object.assign(p, patch);
    await saveDb();
  },
  async featuredSellers(limit) {
    const db = await loadDb();
    return db.profiles
      .filter((p) => p.role === "seller" && !p.suspended)
      .map((p) => ({ ...p, listingCount: db.listings.filter((l) => l.sellerId === p.id && isPublic(l)).length }))
      .filter((p) => p.listingCount > 0)
      .sort((a, b) => Number(b.verified) - Number(a.verified) || b.listingCount - a.listingCount)
      .slice(0, limit);
  },

  async listCategories(includeInactive) {
    const db = await loadDb();
    return db.categories.filter((c) => includeInactive || c.active).sort((a, b) => a.sortOrder - b.sortOrder);
  },
  async upsertCategory(c) {
    const db = await loadDb();
    const i = db.categories.findIndex((x) => x.slug === c.slug);
    if (i >= 0) db.categories[i] = c;
    else db.categories.push(c);
    await saveDb();
  },
  async deleteCategory(slug) {
    const db = await loadDb();
    db.categories = db.categories.filter((c) => c.slug !== slug);
    await saveDb();
  },

  async createEnquiry(e) {
    const db = await loadDb();
    const enq: Enquiry = { ...e, id: randomUUID(), status: "new", createdAt: now() };
    db.enquiries.push(enq);
    await saveDb();
    return enq;
  },
  async sellerEnquiries(sellerId) {
    const db = await loadDb();
    return db.enquiries
      .filter((e) => e.sellerId === sellerId)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .map((e) => ({ ...e, listingTitle: titleFor(db, e.listingId) }));
  },
  async buyerEnquiries(buyerId) {
    const db = await loadDb();
    return db.enquiries
      .filter((e) => e.buyerId === buyerId)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .map((e) => ({ ...e, listingTitle: titleFor(db, e.listingId) }));
  },
  async allEnquiries() {
    const db = await loadDb();
    return [...db.enquiries]
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .map((e) => ({ ...e, listingTitle: titleFor(db, e.listingId) }));
  },
  async setEnquiryStatus(id, status) {
    const db = await loadDb();
    const e = db.enquiries.find((x) => x.id === id);
    if (e) e.status = status;
    await saveDb();
  },
  async getEnquiry(id) {
    const db = await loadDb();
    return db.enquiries.find((x) => x.id === id) ?? null;
  },

  async createReport(r) {
    const db = await loadDb();
    db.reports.push({ ...r, id: randomUUID(), status: "open", createdAt: now() });
    await saveDb();
  },
  async listReports() {
    const db = await loadDb();
    return [...db.reports]
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .map((r) => {
        const l = db.listings.find((x) => x.id === r.listingId);
        return { ...r, listingTitle: l?.title ?? null, listingSlug: l?.slug ?? null };
      });
  },
  async setReportStatus(id, status) {
    const db = await loadDb();
    const r = db.reports.find((x) => x.id === id);
    if (r) r.status = status;
    await saveDb();
  },

  async getSettings() {
    return (await loadDb()).settings;
  },
  async updateSettings(s) {
    const db = await loadDb();
    db.settings = s;
    await saveDb();
  },
  async createContactMessage(m) {
    const db = await loadDb();
    db.messages.push({ ...m, id: randomUUID(), createdAt: now(), handled: false });
    await saveDb();
  },
  async listContactMessages() {
    const db = await loadDb();
    return [...db.messages].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  },
  async setContactHandled(id, handled) {
    const db = await loadDb();
    const m = db.messages.find((x) => x.id === id);
    if (m) m.handled = handled;
    await saveDb();
  },
  async subscribe(email) {
    const db = await loadDb();
    if (!db.subscribers.some((s) => s.email === email)) db.subscribers.push({ email, createdAt: now() });
    await saveDb();
  },
  async listSubscribers() {
    return (await loadDb()).subscribers;
  },
  async stats() {
    const db = await loadDb();
    return {
      users: db.profiles.filter((p) => !p.isSample).length,
      sellers: db.profiles.filter((p) => p.role === "seller").length,
      activeListings: db.listings.filter((l) => isPublic(l) && l.state === "available").length,
      pendingListings: db.listings.filter((l) => l.moderation === "pending").length,
      openReports: db.reports.filter((r) => r.status === "open").length,
      enquiries: db.enquiries.length,
      newMessages: db.messages.filter((m) => !m.handled).length,
      subscribers: db.subscribers.length,
    };
  },
};
