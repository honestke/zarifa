export type Role = "buyer" | "seller" | "admin";
export type SellerType = "individual" | "business";

export type Profile = {
  id: string;
  email: string;
  role: Role;
  displayName: string;
  sellerType: SellerType | null;
  businessName: string | null;
  bio: string | null;
  avatarUrl: string | null;
  phone: string | null; // public contact phone, only shown if the seller provides it
  whatsapp: string | null; // E.164 without "+", e.g. 254712345678
  county: string | null;
  subCounty: string | null;
  town: string | null;
  verified: boolean;
  verificationRequested: boolean;
  suspended: boolean;
  isSample: boolean;
  createdAt: string;
};

export type Moderation = "pending" | "approved" | "rejected" | "removed";
export type ListingState = "available" | "paused" | "sold";

export type Listing = {
  id: string;
  slug: string;
  sellerId: string;
  title: string;
  categorySlug: string;
  description: string;
  price: number; // KSh
  unit: string;
  quantity: number;
  minOrder: number | null;
  images: string[];
  county: string;
  subCounty: string;
  town: string;
  locationDetail: string; // business / trading location, never a home address
  lat: number;
  lng: number;
  state: ListingState;
  moderation: Moderation;
  moderationNote: string | null;
  featured: boolean;
  isSample: boolean;
  views: number;
  createdAt: string;
  updatedAt: string;
};

export type ListingWithSeller = Listing & { seller: Profile | null };

export type Category = {
  slug: string;
  name: string;
  description: string;
  image: string;
  sortOrder: number;
  active: boolean;
};

export type EnquiryStatus = "new" | "read" | "replied" | "closed";
export type Enquiry = {
  id: string;
  listingId: string | null;
  sellerId: string | null;
  buyerId: string | null;
  name: string;
  phone: string;
  email: string | null;
  message: string;
  quantity: string | null;
  kind: "listing" | "bulk" | "logistics" | "partnership" | "services" | "general";
  status: EnquiryStatus;
  createdAt: string;
};

export type Report = {
  id: string;
  listingId: string;
  reporterId: string | null;
  reason: string;
  details: string | null;
  status: "open" | "resolved" | "dismissed";
  createdAt: string;
};

export type Division = {
  slug: string;
  name: string;
  tagline: string;
  summary: string;
  services: string[];
  status: "active" | "enquiries" | "coming-soon";
  image: string;
};

export type Testimonial = { quote: string; name: string; role: string };

export type SiteSettings = {
  contact: {
    phone: string;
    whatsapp: string;
    email: string;
    address: string;
    hours: string;
  };
  social: { facebook: string; instagram: string; x: string; linkedin: string };
  home: {
    heroTitle: string;
    heroAccent: string;
    heroSubtitle: string;
    heroImage: string;
  };
  modules: {
    marketUpdates: boolean;
    opportunities: boolean;
    insights: boolean;
    bulkEnquiries: boolean;
    logistics: boolean;
    partnerships: boolean;
    services: boolean;
  };
  moderation: { requireApproval: boolean };
  divisions: Division[];
  testimonials: Testimonial[];
  updates: { title: string; body: string; kind: "market" | "opportunity" | "insight"; date: string }[];
};

export type ListingQuery = {
  q?: string;
  category?: string;
  county?: string;
  subCounty?: string;
  town?: string;
  minPrice?: number;
  maxPrice?: number;
  availability?: "available" | "all";
  sort?: "newest" | "price-asc" | "price-desc" | "nearest";
  near?: { lat: number; lng: number };
  sellerId?: string;
  featured?: boolean;
  page?: number;
  pageSize?: number;
};

export type ListingInput = {
  title: string;
  categorySlug: string;
  description: string;
  price: number;
  unit: string;
  quantity: number;
  minOrder: number | null;
  images: string[];
  county: string;
  subCounty: string;
  town: string;
  locationDetail: string;
  lat: number;
  lng: number;
  state: ListingState;
};

export type ProfileInput = Partial<
  Pick<
    Profile,
    | "displayName"
    | "sellerType"
    | "businessName"
    | "bio"
    | "avatarUrl"
    | "phone"
    | "whatsapp"
    | "county"
    | "subCounty"
    | "town"
    | "role"
    | "verificationRequested"
  >
>;

export type SessionUser = { id: string; email: string; profile: Profile };
