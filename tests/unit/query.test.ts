import { describe, expect, it } from "vitest";
import { filterListings, isPublic, slugify } from "@/lib/db/query";
import type { Listing } from "@/lib/types";

let n = 0;
const listing = (over: Partial<Listing> = {}): Listing => ({
  id: `id-${++n}`,
  slug: `l-${n}`,
  sellerId: "s1",
  title: "Dry maize",
  categorySlug: "maize",
  description: "Well dried, 90kg bags",
  price: 4000,
  unit: "bag",
  quantity: 10,
  minOrder: null,
  images: [],
  county: "Nakuru",
  subCounty: "Njoro",
  town: "Njoro",
  locationDetail: "",
  lat: -0.33,
  lng: 35.94,
  state: "available",
  moderation: "approved",
  moderationNote: null,
  featured: false,
  isSample: false,
  views: 0,
  createdAt: new Date(2026, 0, n).toISOString(),
  updatedAt: new Date(2026, 0, n).toISOString(),
  ...over,
});

describe("public visibility", () => {
  it("only approved, unpaused listings are public", () => {
    expect(isPublic(listing())).toBe(true);
    expect(isPublic(listing({ state: "sold" }))).toBe(true);
    expect(isPublic(listing({ state: "paused" }))).toBe(false);
    for (const m of ["pending", "rejected", "removed"] as const) expect(isPublic(listing({ moderation: m }))).toBe(false);
  });
});

describe("filterListings", () => {
  const all = [
    listing({ title: "Dry maize", price: 4000 }),
    listing({ title: "Avocado (Hass)", categorySlug: "fruit", county: "Murang'a", price: 30 }),
    listing({ title: "Hidden pending", moderation: "pending" }),
    listing({ title: "Sold beans", state: "sold", price: 9000 }),
    listing({ title: "Tractor hire", categorySlug: "services", county: "Nakuru", featured: true, price: 2500 }),
  ];

  it("never returns hidden listings and hides sold ones unless asked", () => {
    const titles = filterListings(all, {}).items.map((l) => l.title);
    expect(titles).not.toContain("Hidden pending");
    expect(titles).not.toContain("Sold beans");
    expect(filterListings(all, { availability: "all" }).total).toBe(4);
  });

  it("filters by text, category, county, price and featured", () => {
    expect(filterListings(all, { q: "MAIZE dry" }).items.map((l) => l.title)).toEqual(["Dry maize"]);
    expect(filterListings(all, { category: "fruit" }).total).toBe(1);
    expect(filterListings(all, { county: "Nakuru" }).total).toBe(2);
    expect(filterListings(all, { minPrice: 100, maxPrice: 3000 }).items.map((l) => l.title)).toEqual(["Tractor hire"]);
    expect(filterListings(all, { featured: true }).total).toBe(1);
  });

  it("sorts and paginates", () => {
    expect(filterListings(all, { sort: "price-asc" }).items.map((l) => l.price)).toEqual([30, 2500, 4000]);
    expect(filterListings(all, { sort: "price-desc" }).items[0].price).toBe(4000);
    const near = filterListings(all, { sort: "nearest", near: { lat: -0.72, lng: 37.15 } });
    expect(near.items).toHaveLength(3);
    const page = filterListings(all, { pageSize: 2, page: 2 });
    expect(page).toMatchObject({ total: 3, page: 2, pageSize: 2 });
    expect(page.items).toHaveLength(1);
    expect(filterListings(all, { page: -5 }).page).toBe(1);
  });
});

describe("slugify", () => {
  it("makes safe URL slugs", () => {
    expect(slugify("Avocado (Hass) – Grade 1!")).toBe("avocado-hass-grade-1");
    expect(slugify("../../etc/passwd")).toBe("etc-passwd");
    expect(slugify("Ñame fresco")).toBe("name-fresco");
    expect(slugify("x".repeat(100))).toHaveLength(60);
  });
});
