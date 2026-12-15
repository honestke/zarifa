import type { Category, Division, SiteSettings } from "./types";

const U = (id: string, w = 1600) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=70`;
export const unsplash = U;

export const IMAGES = {
  hero: U("1509099381441-ea3c0cf98b94", 2000),
  heroAlt: U("1741874299706-2b8e16839aaa", 1400),
  market: U("1734255026082-82fdc81991f0"),
  hills: U("1650647526661-5dee44d4b62a", 2000),
  seedlingHands: U("1631401551847-78450ef649d8"),
  farmerPhone: U("1586819158505-d7f6227d19d4"),
  truck: U("1598403099921-35590773af6d"),
  greenhouse: U("1625758474222-92183cb2c02c"),
  tea: U("1560603248-7a0649f99bed", 2000),
  farmer: U("1607240204413-e51a4afa6f12"),
};

export const DEFAULT_CATEGORIES: Category[] = [
  ["fresh-fruits", "Fresh fruits", "Avocados, mangoes, bananas, passion fruit and more.", "1725208961101-4c28375bdee7"],
  ["vegetables", "Vegetables", "Tomatoes, cabbages, kale, onions and leafy greens.", "1579113800032-c38bd7635818"],
  ["cereals-grains", "Cereals & grains", "Maize, wheat, rice, sorghum and millet.", "1651667343153-6dc318e27e41"],
  ["beans-legumes", "Beans & legumes", "Dry beans, green grams, peas and lentils.", "1765144815957-6bc44c13fc2c"],
  ["potatoes-tubers", "Potatoes & tubers", "Irish potatoes, sweet potatoes, cassava and arrowroots.", "1518977676601-b53f82aba655"],
  ["dairy", "Dairy products", "Fresh milk, mala, yoghurt and ghee.", "1550583724-b2692b85b150"],
  ["livestock", "Livestock", "Cattle, goats, sheep, pigs and rabbits.", "1596733430284-f7437764b1a9"],
  ["poultry-eggs", "Poultry & eggs", "Layers, broilers, kienyeji chicken and eggs.", "1548550023-2bdb3c5beed7"],
  ["fish-seafood", "Fish & seafood", "Tilapia, omena, Nile perch and farmed fish.", "1607629194532-53c98b8180da"],
  ["seeds-seedlings", "Seeds & seedlings", "Certified seed, grafted seedlings and nursery stock.", "1625758474222-92183cb2c02c"],
  ["farm-inputs", "Fertilizers & farm inputs", "Fertilizers, crop protection and soil amendments.", "1795226565135-e87d057aaba0"],
  ["machinery", "Machinery & equipment", "Tractors, implements, pumps and tools.", "1594771804886-a933bb2d609b"],
  ["animal-feeds", "Animal feeds", "Dairy meal, poultry feed, hay and silage.", "1569466593977-94ee7ed02ec9"],
  ["other", "Other agricultural products", "Honey, coffee, tea and other farm products.", "1771405317876-616a62efd97e"],
].map(([slug, name, description, img], i) => ({
  slug,
  name,
  description,
  image: U(img, 1000),
  sortOrder: i,
  active: true,
}));

export const UNITS = [
  "kg",
  "90kg bag",
  "50kg bag",
  "crate",
  "litre",
  "piece",
  "tonne",
  "tray (30 eggs)",
  "bunch",
  "head",
  "bale",
  "seedling",
  "dozen",
  "acre (lease)",
  "hour (hire)",
  "day (hire)",
];

export const DEFAULT_DIVISIONS: Division[] = [
  {
    slug: "agri-marketplace",
    name: "Zarifa Agri Marketplace",
    tagline: "Where Kenya's farm produce finds its buyers.",
    summary:
      "A location-based marketplace connecting farmers, suppliers, traders and buyers. Sellers advertise produce, inputs and equipment with prices, quantities and trading locations; buyers discover what is available near them and enquire directly.",
    services: [
      "Product listings with prices, quantities and locations",
      "County and map-based product discovery",
      "Direct buyer–seller enquiries and WhatsApp contact",
      "Bulk purchasing and logistics enquiries",
    ],
    status: "active",
    image: IMAGES.market,
  },
  {
    slug: "engineering-solutions",
    name: "Zarifa Agri Engineering & Solutions",
    tagline: "Farm systems engineered for African conditions.",
    summary:
      "Zarifa designs, engineers and supports climate-smart farm systems: hydroponics, greenhouses, Azolla, livestock, irrigation, renewable energy, smart farm automation, contract farming and agribusiness consultancy.",
    services: [
      "Climate-smart agriculture",
      "Hydroponics and greenhouses",
      "Solar irrigation and renewable energy",
      "Azolla and livestock feed systems",
      "Smart farm systems and automation",
      "Contract farming and aggregation",
      "Agribusiness consultancy",
    ],
    status: "enquiries",
    image: IMAGES.greenhouse,
  },
  {
    slug: "next-division",
    name: "More from Zarifa",
    tagline: "New divisions are on the way.",
    summary: "Zarifa is growing. New business divisions will be announced here.",
    services: [],
    status: "coming-soon",
    image: IMAGES.hills,
  },
];

export const DEFAULT_SETTINGS: SiteSettings = {
  contact: { phone: "", whatsapp: "", email: "", address: "", hours: "" },
  social: { facebook: "", instagram: "https://www.instagram.com/zarifa.systems/", x: "", linkedin: "" },
  home: {
    heroTitle: "Connecting Agriculture.",
    heroAccent: "Creating Opportunities.",
    heroSubtitle:
      "Discover agricultural products, connect with farmers and suppliers, and explore opportunities across Kenya through Zarifa.",
    heroImage: IMAGES.hero,
  },
  modules: {
    marketUpdates: false,
    opportunities: false,
    insights: false,
    bulkEnquiries: true,
    logistics: true,
    partnerships: true,
    services: true,
  },
  moderation: { requireApproval: true },
  divisions: DEFAULT_DIVISIONS,
  testimonials: [],
  updates: [],
};

export function categoryName(slug: string, cats: Category[] = DEFAULT_CATEGORIES) {
  return cats.find((c) => c.slug === slug)?.name ?? "Other";
}
