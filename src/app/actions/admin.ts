"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { getRepo } from "@/lib/db";
import { slugify } from "@/lib/db/query";
import { sendEmail } from "@/lib/notify";
import { SITE_URL } from "@/lib/site";
import type { Division, Moderation, SiteSettings } from "@/lib/types";
import { type ActionState, str } from "./shared";

const done = () => revalidatePath("/", "layout");

export async function moderateListingAction(fd: FormData) {
  await requireAdmin();
  const repo = await getRepo();
  const moderation = str(fd, "moderation") as Moderation;
  if (!["pending", "approved", "rejected", "removed"].includes(moderation)) return;
  const l = await repo.getListing(str(fd, "id"));
  if (!l) return;
  const note = str(fd, "note") || null;
  await repo.setListingAdmin(l.id, { moderation, moderationNote: note });
  if (l.seller && !l.seller.isSample && (moderation === "approved" || moderation === "rejected" || moderation === "removed")) {
    await sendEmail(
      await repo.emailFor(l.seller.id),
      `Your Zarifa listing "${l.title}" was ${moderation}`,
      `${note ? `Note from Zarifa: ${note}\n\n` : ""}Manage your listings: ${SITE_URL}/dashboard/listings`,
    );
  }
  done();
}

export async function toggleFeaturedAction(fd: FormData) {
  await requireAdmin();
  await (await getRepo()).setListingAdmin(str(fd, "id"), { featured: str(fd, "featured") === "true" });
  done();
}

export async function setUserAction(fd: FormData) {
  const admin = await requireAdmin();
  const id = str(fd, "id");
  const field = str(fd, "field");
  const value = str(fd, "value");
  const repo = await getRepo();
  if (field === "role" && ["buyer", "seller", "admin"].includes(value)) {
    if (id === admin.id && value !== "admin") return; // never lock yourself out
    await repo.setProfileAdmin(id, { role: value as "buyer" | "seller" | "admin" });
  } else if (field === "verified") {
    await repo.setProfileAdmin(id, { verified: value === "true", verificationRequested: false });
  } else if (field === "suspended") {
    if (id === admin.id) return;
    await repo.setProfileAdmin(id, { suspended: value === "true" });
  }
  done();
}

export async function saveCategoryAction(_: ActionState, fd: FormData): Promise<ActionState> {
  await requireAdmin();
  const name = str(fd, "name");
  if (name.length < 2) return { error: "Enter a category name." };
  const slug = str(fd, "slug") || slugify(name);
  await (await getRepo()).upsertCategory({
    slug,
    name,
    description: str(fd, "description"),
    image: str(fd, "image"),
    sortOrder: Number(str(fd, "sortOrder")) || 0,
    active: fd.get("active") === "on",
  });
  done();
  return { ok: true, message: `Saved "${name}".` };
}

export async function deleteCategoryAction(fd: FormData) {
  await requireAdmin();
  const repo = await getRepo();
  const slug = str(fd, "slug");
  const { byCategory } = await repo.listingCounts();
  const inUse = (await repo.adminListings({ moderation: "all" })).some((l) => l.categorySlug === slug);
  if (inUse || byCategory[slug]) {
    // Categories with listings are deactivated rather than deleted.
    const cat = (await repo.listCategories(true)).find((c) => c.slug === slug);
    if (cat) await repo.upsertCategory({ ...cat, active: false });
  } else {
    await repo.deleteCategory(slug);
  }
  done();
}

export async function reportStatusAction(fd: FormData) {
  await requireAdmin();
  const status = str(fd, "status");
  if (!["open", "resolved", "dismissed"].includes(status)) return;
  await (await getRepo()).setReportStatus(str(fd, "id"), status as "open" | "resolved" | "dismissed");
  done();
}

export async function messageHandledAction(fd: FormData) {
  await requireAdmin();
  await (await getRepo()).setContactHandled(str(fd, "id"), str(fd, "handled") === "true");
  done();
}

/** Saves one section of site settings (contact, home, modules, moderation, divisions, testimonials, updates). */
export async function saveSettingsAction(_: ActionState, fd: FormData): Promise<ActionState> {
  await requireAdmin();
  const repo = await getRepo();
  const s: SiteSettings = structuredClone(await repo.getSettings());
  const section = str(fd, "section");
  switch (section) {
    case "contact":
      s.contact = { phone: str(fd, "phone"), whatsapp: str(fd, "whatsapp").replace(/\D/g, ""), email: str(fd, "email"), address: str(fd, "address"), hours: str(fd, "hours") };
      s.social = { facebook: str(fd, "facebook"), instagram: str(fd, "instagram"), x: str(fd, "x"), linkedin: str(fd, "linkedin") };
      break;
    case "home":
      s.home = { heroTitle: str(fd, "heroTitle"), heroAccent: str(fd, "heroAccent"), heroSubtitle: str(fd, "heroSubtitle"), heroImage: str(fd, "heroImage") || s.home.heroImage };
      break;
    case "modules":
      for (const k of Object.keys(s.modules) as (keyof SiteSettings["modules"])[]) s.modules[k] = fd.get(k) === "on";
      s.moderation.requireApproval = fd.get("requireApproval") === "on";
      break;
    case "divisions": {
      const n = Number(str(fd, "count"));
      const out: Division[] = [];
      for (let i = 0; i < n; i++) {
        const name = str(fd, `name_${i}`);
        if (!name || fd.get(`delete_${i}`) === "on") continue;
        out.push({
          slug: str(fd, `slug_${i}`) || slugify(name),
          name,
          tagline: str(fd, `tagline_${i}`),
          summary: str(fd, `summary_${i}`),
          services: str(fd, `services_${i}`).split("\n").map((x) => x.trim()).filter(Boolean),
          status: (["active", "enquiries", "coming-soon"].includes(str(fd, `status_${i}`)) ? str(fd, `status_${i}`) : "coming-soon") as Division["status"],
          image: str(fd, `image_${i}`),
        });
      }
      s.divisions = out;
      break;
    }
    case "testimonials":
      s.testimonials = str(fd, "testimonials")
        .split("\n")
        .map((line) => line.split("|").map((x) => x.trim()))
        .filter((p) => p[0])
        .map(([quote, name = "", role = ""]) => ({ quote, name, role }));
      break;
    case "updates": {
      const title = str(fd, "title");
      const remove = str(fd, "remove");
      if (remove !== "") s.updates.splice(Number(remove), 1);
      else if (title) {
        const kind = str(fd, "kind");
        s.updates.unshift({ title, body: str(fd, "body"), kind: (["market", "opportunity", "insight"].includes(kind) ? kind : "insight") as "market", date: new Date().toISOString() });
      }
      break;
    }
    default:
      return { error: "Unknown section." };
  }
  await repo.updateSettings(s);
  done();
  return { ok: true, message: "Saved." };
}

/**
 * Supabase only: loads default categories and settings, and optionally the
 * clearly-labelled sample sellers/listings. Requires SUPABASE_SERVICE_ROLE_KEY
 * (sample sellers need auth users). Safe to run more than once.
 */
export async function seedSupabaseAction(_: ActionState, fd: FormData): Promise<ActionState> {
  await requireAdmin();
  const { BACKEND, SUPABASE_URL } = await import("@/lib/backend");
  if (BACKEND !== "supabase") return { error: "The local backend already includes default data." };
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!serviceKey) return { error: "Set SUPABASE_SERVICE_ROLE_KEY in the server environment first." };
  const { createClient } = await import("@supabase/supabase-js");
  const { DEFAULT_CATEGORIES, DEFAULT_SETTINGS } = await import("@/lib/catalog");
  const sb = createClient(SUPABASE_URL, serviceKey, { auth: { persistSession: false } });

  const cats = await sb.from("categories").upsert(
    DEFAULT_CATEGORIES.map((c) => ({ slug: c.slug, name: c.name, description: c.description, image: c.image, sort_order: c.sortOrder, active: c.active })),
    { onConflict: "slug", ignoreDuplicates: true },
  );
  if (cats.error) return { error: cats.error.message };
  const existing = await sb.from("site_settings").select("key").eq("key", "settings").maybeSingle();
  if (!existing.data) await sb.from("site_settings").insert({ key: "settings", value: DEFAULT_SETTINGS });

  if (fd.get("samples") === "on") {
    const { SAMPLE_PROFILES, SAMPLE_LISTINGS } = await import("@/lib/sample-data");
    const { randomBytes } = await import("crypto");
    const idMap = new Map<string, string>();
    for (const p of SAMPLE_PROFILES) {
      const found = await sb.from("profiles").select("id").eq("email", p.email).maybeSingle();
      let id = found.data?.id as string | undefined;
      if (!id) {
        const created = await sb.auth.admin.createUser({ email: p.email, password: randomBytes(24).toString("hex"), email_confirm: true, user_metadata: { display_name: p.displayName, role: "seller" } });
        if (created.error) return { error: created.error.message };
        id = created.data.user.id;
      }
      idMap.set(p.id, id);
      await sb.from("profiles").update({ display_name: p.displayName, role: "seller", seller_type: p.sellerType, business_name: p.businessName, bio: p.bio, county: p.county, sub_county: p.subCounty, town: p.town, is_sample: true }).eq("id", id);
    }
    const rows = SAMPLE_LISTINGS.map((l) => ({
      slug: l.slug, seller_id: idMap.get(l.sellerId), title: l.title, category_slug: l.categorySlug, description: l.description, price: l.price, unit: l.unit,
      quantity: l.quantity, min_order: l.minOrder, images: l.images, county: l.county, sub_county: l.subCounty, town: l.town, location_detail: l.locationDetail,
      lat: l.lat, lng: l.lng, state: l.state, moderation: "approved", featured: l.featured, is_sample: true, views: l.views, created_at: l.createdAt,
    }));
    const ins = await sb.from("listings").upsert(rows, { onConflict: "slug", ignoreDuplicates: true });
    if (ins.error) return { error: ins.error.message };
  }
  done();
  return { ok: true, message: "Default data loaded." };
}

/** Removes every sample listing (both backends). */
export async function removeSamplesAction(): Promise<void> {
  await requireAdmin();
  const repo = await getRepo();
  for (const l of await repo.adminListings({ moderation: "all" })) if (l.isSample) await repo.deleteListing(l.id);
  done();
}
