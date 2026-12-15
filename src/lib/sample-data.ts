// Demonstration data. Every record here is flagged isSample and shown with a
// "Sample listing" badge. Sample sellers are not verified and have no contact
// numbers, so no real person can be contacted by mistake.
import { unsplash as U } from "./catalog";
import { findCounty } from "./kenya";
import type { Listing, Profile } from "./types";

const now = Date.now();
const daysAgo = (d: number) => new Date(now - d * 86400000).toISOString();

type SellerSeed = [id: string, name: string, type: "individual" | "business", county: string, sub: string, town: string, bio: string];
const SELLERS: SellerSeed[] = [
  ["sample-seller-1", "Ol Kalou Potato Growers (sample)", "business", "Nyandarua", "Ol Kalou", "Ol Kalou", "Sample profile of a potato growers' group trading from Ol Kalou market."],
  ["sample-seller-2", "Kitale Grain Traders (sample)", "business", "Trans Nzoia", "Saboti", "Kitale", "Sample profile of a maize and beans aggregator near Kitale."],
  ["sample-seller-3", "Murang'a Avocado Farm (sample)", "individual", "Murang'a", "Kandara", "Kandara", "Sample profile of a smallholder Hass avocado grower."],
  ["sample-seller-4", "Nakuru Dairy Collective (sample)", "business", "Nakuru", "Njoro", "Njoro", "Sample profile of a dairy collection point."],
  ["sample-seller-5", "Lake Basin Fish Traders (sample)", "business", "Kisumu", "Kisumu Central", "Kisumu", "Sample profile of a fresh fish trader at the lakeside."],
  ["sample-seller-6", "Meru Fresh Produce (sample)", "individual", "Meru", "Imenti North", "Meru Town", "Sample profile of a vegetable and fruit farmer."],
  ["sample-seller-7", "Eldoret Farm Machinery Hire (sample)", "business", "Uasin Gishu", "Kapseret", "Eldoret", "Sample profile of an equipment hire business."],
  ["sample-seller-8", "Kiambu Poultry Farm (sample)", "individual", "Kiambu", "Githunguri", "Githunguri", "Sample profile of a layers and kienyeji poultry farm."],
];

export const SAMPLE_PROFILES: Profile[] = SELLERS.map(([id, name, type, county, sub, town, bio], i) => ({
  id,
  email: `${id}@example.invalid`,
  role: "seller",
  displayName: name,
  sellerType: type,
  businessName: type === "business" ? name : null,
  bio,
  avatarUrl: null,
  phone: null,
  whatsapp: null,
  county,
  subCounty: sub,
  town,
  verified: false,
  verificationRequested: false,
  suspended: false,
  isSample: true,
  createdAt: daysAgo(60 - i),
}));

type L = [seller: number, title: string, cat: string, price: number, unit: string, qty: number, min: number | null, img: string[], days: number, desc: string, featured?: boolean];
const LISTINGS: L[] = [
  [1, "Shangi Irish potatoes", "potatoes-tubers", 2800, "50kg bag", 400, 10, ["1518977676601-b53f82aba655", "1675501344642-92d35d90fe51"], 1, "Freshly harvested Shangi potatoes, sorted and bagged. Suitable for chips and household use. Collection from Ol Kalou market; transport can be discussed.", true],
  [1, "Dutch Robjin potatoes, ware grade", "potatoes-tubers", 3100, "50kg bag", 150, 5, ["1635774855536-9728f2610245"], 6, "Red-skinned Dutch Robjin potatoes, ware grade. Good keeping quality."],
  [2, "Dry white maize", "cereals-grains", 3600, "90kg bag", 600, 20, ["1651667343153-6dc318e27e41", "1559631526-5716df3cfacd"], 2, "Shelled, sun-dried white maize at about 13% moisture. Available for bulk buyers and millers. Loading at Kitale.", true],
  [2, "Rosecoco beans", "beans-legumes", 11500, "90kg bag", 80, 2, ["1765144815957-6bc44c13fc2c"], 4, "Cleaned rosecoco beans from this season's harvest."],
  [2, "Green grams (ndengu)", "beans-legumes", 160, "kg", 2000, 50, ["1615485500710-aa71300612aa"], 9, "Sorted green grams, bagged on request."],
  [3, "Hass avocados, export-size", "fresh-fruits", 45, "kg", 3000, 200, ["1612506266679-606568a33215", "1519162808019-7de1683fa2ad"], 1, "Hass avocados from a smallholder orchard. Sizes 18–22. Harvested to order.", true],
  [3, "Apple mangoes", "fresh-fruits", 1200, "crate", 60, 2, ["1787174314310-af23aecc8493"], 7, "Sweet apple mangoes, crate of roughly 20kg."],
  [4, "Fresh raw milk", "dairy", 55, "litre", 800, 20, ["1550583724-b2692b85b150"], 0, "Raw cow milk collected twice daily. Suited to processors and hotels. Cold chain must be arranged by the buyer.", true],
  [4, "Dairy meal and hay bales", "animal-feeds", 350, "bale", 500, 10, ["1569466593977-94ee7ed02ec9"], 12, "Rhodes grass hay bales, stored dry."],
  [5, "Fresh tilapia", "fish-seafood", 450, "kg", 300, 10, ["1769771861175-2cdcdf5108db", "1607629194532-53c98b8180da"], 1, "Fresh lake tilapia, sorted by size. Same-day pickup at the landing beach.", true],
  [6, "Tomatoes (Anna F1)", "vegetables", 3500, "crate", 120, 3, ["1582284540020-8acbe03f4924", "1769489023745-5d4effc83b9e"], 2, "Firm Anna F1 tomatoes, about 64kg crates."],
  [6, "Cabbages", "vegetables", 40, "head", 5000, 100, ["1780359398730-046b3f654ef2"], 3, "Gloria F1 cabbages, 2–3kg heads."],
  [6, "Red onions", "vegetables", 90, "kg", 1500, 50, ["1618512496248-a07fe83aa8cb"], 10, "Cured red bulb onions."],
  [7, "Tractor ploughing services", "machinery", 3500, "acre (lease)", 50, 1, ["1594771804886-a933bb2d609b", "1696441567908-6a04d49e1350"], 5, "Tractor with disc plough and harrow for hire. Price per acre, ploughing only. Operator included.", true],
  [8, "Brown eggs", "poultry-eggs", 420, "tray (30 eggs)", 200, 5, ["1498654077810-12c21d4d6dc3", "1506976785307-8732e854ad03"], 0, "Fresh eggs from free-range layers, collected daily."],
  [8, "Kienyeji chicken (live)", "poultry-eggs", 900, "piece", 60, 5, ["1588597989061-b60ad0eefdbf"], 8, "Improved kienyeji birds, about 5 months old."],
  [3, "Grafted Hass avocado seedlings", "seeds-seedlings", 250, "seedling", 1000, 20, ["1625758474222-92183cb2c02c"], 14, "Grafted Hass seedlings ready for transplanting."],
  [7, "Honey, raw", "other", 1000, "kg", 80, 2, ["1771405317876-616a62efd97e"], 11, "Raw honey, strained. Supplied in 1kg jars."],
  [1, "Goats (Galla crosses)", "livestock", 9500, "head", 25, 1, ["1560819400-434c188f63ef"], 13, "Healthy Galla-cross goats, dewormed."],
  [2, "Wheat", "cereals-grains", 4200, "90kg bag", 300, 10, ["1529511582893-2d7e684dd128"], 16, "Clean wheat grain suitable for milling."],
];

function hash(s: string) {
  let h = 0;
  for (const c of s) h = (h * 31 + c.charCodeAt(0)) | 0;
  return h;
}

export const SAMPLE_LISTINGS: Listing[] = LISTINGS.map(([s, title, cat, price, unit, qty, min, imgs, days, desc, featured], i) => {
  const seller = SAMPLE_PROFILES[s - 1];
  const county = findCounty(seller.county)!;
  const jitter = (n: number) => ((hash(title + n) % 100) / 100) * 0.12;
  const id = `sample-${i + 1}`;
  return {
    id,
    slug: `${title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}-${id}`,
    sellerId: seller.id,
    title,
    categorySlug: cat,
    description: desc,
    price,
    unit,
    quantity: qty,
    minOrder: min,
    images: imgs.map((x) => U(x, 1200)),
    county: seller.county!,
    subCounty: seller.subCounty!,
    town: seller.town!,
    locationDetail: `${seller.town} market area`,
    lat: Math.round((county.lat + jitter(1)) * 100) / 100,
    lng: Math.round((county.lng + jitter(2)) * 100) / 100,
    state: "available",
    moderation: "approved",
    moderationNote: null,
    featured: !!featured,
    isSample: true,
    views: Math.abs(hash(title)) % 140,
    createdAt: daysAgo(days),
    updatedAt: daysAgo(days),
  };
});
