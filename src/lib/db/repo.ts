import type {
  Category,
  Enquiry,
  EnquiryStatus,
  Listing,
  ListingInput,
  ListingQuery,
  ListingWithSeller,
  Moderation,
  Profile,
  ProfileInput,
  Report,
  SiteSettings,
} from "../types";

export type Page<T> = { items: T[]; total: number; page: number; pageSize: number };

export type ContactMessage = {
  id: string;
  name: string;
  email: string | null;
  phone: string | null;
  subject: string;
  message: string;
  createdAt: string;
  handled: boolean;
};

export type Stats = {
  users: number;
  sellers: number;
  activeListings: number;
  pendingListings: number;
  openReports: number;
  enquiries: number;
  newMessages: number;
  subscribers: number;
};

/**
 * Storage backend. Two implementations: Supabase (production) and a JSON file
 * store (local development / demos without a Supabase project).
 * Authorization is enforced in server actions AND, for Supabase, by RLS.
 */
export interface Repo {
  // Listings
  searchListings(q: ListingQuery): Promise<Page<ListingWithSeller>>;
  getListing(idOrSlug: string): Promise<ListingWithSeller | null>;
  sellerListings(sellerId: string): Promise<Listing[]>;
  adminListings(filter: { moderation?: Moderation | "all"; q?: string }): Promise<ListingWithSeller[]>;
  createListing(sellerId: string, input: ListingInput, moderation: Moderation): Promise<Listing>;
  updateListing(id: string, patch: Partial<ListingInput>, opts?: { resetModeration?: boolean }): Promise<Listing>;
  setListingAdmin(id: string, patch: { moderation?: Moderation; moderationNote?: string | null; featured?: boolean }): Promise<void>;
  deleteListing(id: string): Promise<void>;
  incrementViews(id: string): Promise<void>;
  listingCounts(): Promise<{ byCategory: Record<string, number>; byCounty: Record<string, number> }>;

  // Profiles
  getProfile(id: string): Promise<Profile | null>;
  /** A user's email, for server-side notifications only. Never send it to the browser. */
  emailFor(id: string): Promise<string | null>;
  updateProfile(id: string, patch: ProfileInput): Promise<Profile>;
  listProfiles(filter?: { role?: string; q?: string; verification?: boolean }): Promise<Profile[]>;
  setProfileAdmin(id: string, patch: { role?: Profile["role"]; verified?: boolean; suspended?: boolean; verificationRequested?: boolean }): Promise<void>;
  featuredSellers(limit: number): Promise<(Profile & { listingCount: number })[]>;

  // Categories
  listCategories(includeInactive?: boolean): Promise<Category[]>;
  upsertCategory(c: Category): Promise<void>;
  deleteCategory(slug: string): Promise<void>;

  // Enquiries
  createEnquiry(e: Omit<Enquiry, "id" | "createdAt" | "status">): Promise<Enquiry>;
  sellerEnquiries(sellerId: string): Promise<(Enquiry & { listingTitle: string | null })[]>;
  buyerEnquiries(buyerId: string): Promise<(Enquiry & { listingTitle: string | null })[]>;
  allEnquiries(): Promise<(Enquiry & { listingTitle: string | null })[]>;
  setEnquiryStatus(id: string, status: EnquiryStatus): Promise<void>;
  getEnquiry(id: string): Promise<Enquiry | null>;

  // Reports
  createReport(r: Omit<Report, "id" | "createdAt" | "status">): Promise<void>;
  listReports(): Promise<(Report & { listingTitle: string | null; listingSlug: string | null })[]>;
  setReportStatus(id: string, status: Report["status"]): Promise<void>;

  // Site settings & misc
  getSettings(): Promise<SiteSettings>;
  updateSettings(s: SiteSettings): Promise<void>;
  createContactMessage(m: Omit<ContactMessage, "id" | "createdAt" | "handled">): Promise<void>;
  listContactMessages(): Promise<ContactMessage[]>;
  setContactHandled(id: string, handled: boolean): Promise<void>;
  subscribe(email: string): Promise<void>;
  listSubscribers(): Promise<{ email: string; createdAt: string }[]>;
  stats(): Promise<Stats>;
}
