import { distanceKm } from "../kenya";
import type { Listing, ListingQuery } from "../types";

export const DEFAULT_PAGE_SIZE = 12;

/** Publicly visible = approved by moderation and not paused by the seller. */
export function isPublic(l: Listing) {
  return l.moderation === "approved" && l.state !== "paused";
}

/** In-memory filtering used by the local backend (mirrors the SQL in supabase.ts). */
export function filterListings(all: Listing[], q: ListingQuery) {
  const terms = (q.q ?? "").toLowerCase().split(/\s+/).filter(Boolean);
  let rows = all.filter((l) => {
    if (!isPublic(l)) return false;
    if ((q.availability ?? "available") === "available" && l.state !== "available") return false;
    if (q.category && l.categorySlug !== q.category) return false;
    if (q.county && l.county !== q.county) return false;
    if (q.subCounty && l.subCounty !== q.subCounty) return false;
    if (q.town && !l.town.toLowerCase().includes(q.town.toLowerCase())) return false;
    if (q.minPrice != null && l.price < q.minPrice) return false;
    if (q.maxPrice != null && l.price > q.maxPrice) return false;
    if (q.sellerId && l.sellerId !== q.sellerId) return false;
    if (q.featured && !l.featured) return false;
    if (terms.length) {
      const hay = `${l.title} ${l.description} ${l.county} ${l.town} ${l.subCounty} ${l.categorySlug}`.toLowerCase();
      if (!terms.every((t) => hay.includes(t))) return false;
    }
    return true;
  });
  rows = sortListings(rows, q);
  const pageSize = q.pageSize ?? DEFAULT_PAGE_SIZE;
  const page = Math.max(1, q.page ?? 1);
  return { items: rows.slice((page - 1) * pageSize, page * pageSize), total: rows.length, page, pageSize };
}

export function sortListings(rows: Listing[], q: ListingQuery) {
  const sorted = [...rows];
  switch (q.sort) {
    case "price-asc":
      return sorted.sort((a, b) => a.price - b.price);
    case "price-desc":
      return sorted.sort((a, b) => b.price - a.price);
    case "nearest":
      if (q.near) return sorted.sort((a, b) => distanceKm(q.near!, a) - distanceKm(q.near!, b));
      return sorted.sort(byNewest);
    default:
      return sorted.sort(byNewest);
  }
}

const byNewest = (a: Listing, b: Listing) => b.createdAt.localeCompare(a.createdAt);

export function slugify(s: string) {
  return s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "") // drop accents: "Ñame" -> "name", not "n-ame"
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 60);
}
