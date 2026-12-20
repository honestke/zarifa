import { describe, expect, it } from "vitest";
import { displayPhone, enquiryText, ksh, normaliseKePhone, sellerName, whatsappLink } from "@/lib/format";
import { approximate, COUNTIES, distanceKm, findCounty, nearestCounty } from "@/lib/kenya";
import { parseListingQuery, toSearch } from "@/lib/search-params";

describe("Kenyan phone numbers", () => {
  it.each([
    ["0712 345 678", "254712345678"],
    ["+254 712 345 678", "254712345678"],
    ["712345678", "254712345678"],
    ["0110 123 456", "254110123456"],
  ])("normalises %s", (raw, e164) => expect(normaliseKePhone(raw)).toBe(e164));
  it.each(["", null, "12345", "0812345678", "2547123456789", "07123abc"])("rejects %s", (raw) =>
    expect(normaliseKePhone(raw)).toBeNull(),
  );
  it("formats for display", () => expect(displayPhone("254712345678")).toBe("+254 712 345 678"));
});

describe("formatting", () => {
  it("prices", () => {
    expect(ksh(4200)).toBe("KSh 4,200");
    expect(ksh(12.5)).toBe("KSh 12.5");
  });
  it("WhatsApp links escape the message", () => {
    expect(whatsappLink("254712345678", enquiryText("Dry Maize & Beans"))).toContain("dry%20maize%20%26%20beans");
  });
  it("seller name prefers the business name", () => {
    expect(sellerName({ businessName: "Kilimo Ltd", displayName: "Amina" })).toBe("Kilimo Ltd");
    expect(sellerName({ businessName: null, displayName: "Amina" })).toBe("Amina");
    expect(sellerName(null)).toBe("Seller");
  });
});

describe("counties and location privacy", () => {
  it("has all 47 counties", () => {
    expect(COUNTIES).toHaveLength(47);
    expect(new Set(COUNTIES.map((c) => c.code)).size).toBe(47);
    expect(findCounty(" nairobi ")?.code).toBe(47);
    expect(findCounty("Atlantis")).toBeUndefined();
  });
  it("finds the nearest county and distances", () => {
    expect(nearestCounty({ lat: -1.3, lng: 36.8 }).name).toBe("Nairobi");
    expect(distanceKm({ lat: -1.29, lng: 36.82 }, { lat: -4.04, lng: 39.67 })).toBeGreaterThan(400);
  });
  it("rounds public coordinates to about 1 km", () => {
    expect(approximate(-1.171234)).toBe(-1.17);
    expect(approximate(36.835678)).toBe(36.84);
  });
});

describe("marketplace query strings", () => {
  it("parses valid filters and ignores junk", () => {
    const q = parseListingQuery({ q: "maize", minPrice: "100", maxPrice: "abc", sort: "drop table", lat: "-1.3", lng: "36.8", page: "2" });
    expect(q).toMatchObject({ q: "maize", minPrice: 100, maxPrice: undefined, sort: "newest", near: { lat: -1.3, lng: 36.8 }, page: 2 });
    expect(parseListingQuery({ availability: "all", sort: ["price-asc", "x"] })).toMatchObject({ availability: "all", sort: "price-asc" });
  });
  it("builds search strings without empty values", () => {
    expect(toSearch({ q: "maize & beans", county: "", page: 2, x: null })).toBe("?q=maize+%26+beans&page=2");
    expect(toSearch({})).toBe("");
  });
});
