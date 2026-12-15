import type { ListingQuery } from "./types";

type SP = Record<string, string | string[] | undefined>;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";
const n = (v: string) => (v !== "" && Number.isFinite(Number(v)) ? Number(v) : undefined);

export function parseListingQuery(sp: SP): ListingQuery {
  const sort = one(sp.sort);
  const lat = n(one(sp.lat));
  const lng = n(one(sp.lng));
  return {
    q: one(sp.q) || undefined,
    category: one(sp.category) || undefined,
    county: one(sp.county) || undefined,
    subCounty: one(sp.subCounty) || undefined,
    town: one(sp.town) || undefined,
    minPrice: n(one(sp.minPrice)),
    maxPrice: n(one(sp.maxPrice)),
    availability: one(sp.availability) === "all" ? "all" : "available",
    sort: (["newest", "price-asc", "price-desc", "nearest"].includes(sort) ? sort : "newest") as ListingQuery["sort"],
    near: lat != null && lng != null ? { lat, lng } : undefined,
    page: n(one(sp.page)) ?? 1,
  };
}

export function toSearch(q: Record<string, string | number | undefined | null>) {
  const p = new URLSearchParams();
  for (const [k, v] of Object.entries(q)) if (v !== undefined && v !== null && v !== "") p.set(k, String(v));
  const s = p.toString();
  return s ? `?${s}` : "";
}
