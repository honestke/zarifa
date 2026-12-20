"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireSeller, getSessionUser } from "@/lib/auth";
import { throttle } from "@/lib/throttle";
import { getRepo } from "@/lib/db";
import { approximate, findCounty } from "@/lib/kenya";
import { saveImages, MAX_IMAGES } from "@/lib/uploads";
import type { ListingState } from "@/lib/types";
import { type ActionState, fieldErrors, str } from "./shared";

const num = (fd: FormData, k: string) => {
  const s = str(fd, k).replace(/,/g, "");
  return s === "" ? NaN : Number(s);
};

const ListingSchema = z.object({
  title: z.string().min(3, "Give your product a name (at least 3 letters).").max(120),
  categorySlug: z.string().min(1, "Choose a category."),
  description: z.string().min(10, "Describe your product in a sentence or two.").max(4000),
  price: z.number({ error: "Enter a price." }).positive("Enter a price above 0.").max(100_000_000),
  unit: z.string().min(1, "Choose a unit.").max(40),
  quantity: z.number({ error: "Enter the quantity available." }).positive("Enter the quantity available."),
  minOrder: z.number().positive().nullable(),
  county: z.string().refine((c) => !!findCounty(c), "Choose a county."),
  subCounty: z.string().min(1, "Choose a sub-county."),
  town: z.string().min(2, "Enter the town or nearest market.").max(80),
  locationDetail: z.string().max(120),
  lat: z.number().min(-5).max(5.5),
  lng: z.number().min(33.5).max(42.5),
  state: z.enum(["available", "paused", "sold"]),
});

export async function saveListingAction(_: ActionState, fd: FormData): Promise<ActionState> {
  const user = await requireSeller("/dashboard/listings/new");
  const repo = await getRepo();
  const id = str(fd, "id");
  const existing = id ? await repo.getListing(id) : null;
  if (id && (!existing || (existing.sellerId !== user.id && user.profile.role !== "admin"))) {
    return { error: "You can only edit your own listings." };
  }

  const county = findCounty(str(fd, "county"));
  let lat = num(fd, "lat");
  let lng = num(fd, "lng");
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
    lat = county?.lat ?? NaN;
    lng = county?.lng ?? NaN;
  }
  const min = num(fd, "minOrder");
  const parsed = ListingSchema.safeParse({
    title: str(fd, "title"),
    categorySlug: str(fd, "categorySlug"),
    description: str(fd, "description"),
    price: num(fd, "price"),
    unit: str(fd, "unit"),
    quantity: num(fd, "quantity"),
    minOrder: Number.isFinite(min) ? min : null,
    county: str(fd, "county"),
    subCounty: str(fd, "subCounty"),
    town: str(fd, "town"),
    locationDetail: str(fd, "locationDetail"),
    lat,
    lng,
    state: (str(fd, "state") || "available") as ListingState,
  });
  if (!parsed.success) return { fieldErrors: fieldErrors(parsed.error.issues), error: "Please fix the highlighted fields." };

  const keep = fd.getAll("keepImages").map(String).filter((u) => existing?.images.includes(u));
  let uploaded: string[] = [];
  try {
    const files = fd.getAll("images").filter((f): f is File => f instanceof File);
    if (keep.length + files.filter((f) => f.size > 0).length > MAX_IMAGES) {
      return { fieldErrors: { images: `A listing can have at most ${MAX_IMAGES} photos.` } };
    }
    uploaded = await saveImages(files, user.id);
  } catch (e) {
    return { fieldErrors: { images: (e as Error).message } };
  }
  const images = [...keep, ...uploaded];
  if (!images.length) return { fieldErrors: { images: "Add at least one photo of your product." } };

  const input = { ...parsed.data, lat: approximate(parsed.data.lat), lng: approximate(parsed.data.lng), images };
  const settings = await repo.getSettings();
  const needsReview = settings.moderation.requireApproval && user.profile.role !== "admin";

  if (existing) {
    // Material changes to an approved listing go back to review to prevent bait-and-switch.
    const material =
      existing.title !== input.title || existing.description !== input.description || existing.categorySlug !== input.categorySlug ||
      uploaded.length > 0;
    await repo.updateListing(existing.id, input, { resetModeration: needsReview && material && existing.moderation === "approved" });
  } else {
    await repo.createListing(user.id, input, needsReview ? "pending" : "approved");
  }
  revalidatePath("/", "layout");
  redirect(`/dashboard/listings?saved=${existing ? "updated" : needsReview ? "pending" : "published"}`);
}

async function ownListing(id: string) {
  const user = await requireSeller();
  const repo = await getRepo();
  const l = await repo.getListing(id);
  if (!l || (l.sellerId !== user.id && user.profile.role !== "admin")) throw new Error("Not allowed");
  return { repo, l };
}

export async function setListingStateAction(fd: FormData) {
  const state = str(fd, "state") as ListingState;
  if (!["available", "paused", "sold"].includes(state)) return;
  const { repo, l } = await ownListing(str(fd, "id"));
  await repo.updateListing(l.id, { state });
  revalidatePath("/", "layout");
}

export async function updateQuickAction(fd: FormData) {
  const { repo, l } = await ownListing(str(fd, "id"));
  const price = Number(str(fd, "price").replace(/,/g, ""));
  const quantity = Number(str(fd, "quantity").replace(/,/g, ""));
  if (!(price > 0) || !(quantity >= 0)) return;
  await repo.updateListing(l.id, { price, quantity, state: quantity === 0 ? "sold" : l.state });
  revalidatePath("/", "layout");
}

export async function deleteListingAction(fd: FormData) {
  const { repo, l } = await ownListing(str(fd, "id"));
  await repo.deleteListing(l.id);
  revalidatePath("/", "layout");
  redirect("/dashboard/listings?saved=deleted");
}

const REASONS = ["Misleading or fake product", "Suspected fraud or scam", "Wrong price or category", "Offensive content", "Already sold", "Other"];

export async function reportListingAction(_: ActionState, fd: FormData): Promise<ActionState> {
  const reason = str(fd, "reason");
  if (!REASONS.includes(reason)) return { error: "Choose a reason." };
  const limited = await throttle("report");
  if (limited) return { error: limited };
  const repo = await getRepo();
  const l = await repo.getListing(str(fd, "listingId"));
  if (!l) return { error: "Listing not found." };
  const user = await getSessionUser();
  await repo.createReport({ listingId: l.id, reporterId: user?.id ?? null, reason, details: str(fd, "details").slice(0, 1000) || null });
  return { ok: true, message: "Thank you. Our team will review this listing." };
}
