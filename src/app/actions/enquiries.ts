"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getSessionUser, requireUser } from "@/lib/auth";
import { getRepo } from "@/lib/db";
import { normaliseKePhone, sellerName } from "@/lib/format";
import { sendEmail } from "@/lib/notify";
import { throttle } from "@/lib/throttle";
import { SITE_URL } from "@/lib/site";
import type { Enquiry, EnquiryStatus } from "@/lib/types";
import { type ActionState, fieldErrors, isBot, str } from "./shared";

const EnquirySchema = z.object({
  name: z.string().min(2, "Enter your name.").max(80),
  phone: z.string().refine((p) => !!normaliseKePhone(p), "Enter a valid Kenyan phone number, e.g. 0712 345 678."),
  email: z.union([z.literal(""), z.email("Enter a valid email or leave it blank.")]),
  message: z.string().min(5, "Write a short message.").max(2000),
  quantity: z.string().max(80),
});

const KINDS: Enquiry["kind"][] = ["listing", "bulk", "logistics", "partnership", "services", "general"];

export async function sendEnquiryAction(_: ActionState, fd: FormData): Promise<ActionState> {
  if (isBot(fd)) return { ok: true, message: "Enquiry sent." };
  const limited = await throttle("enquiry");
  if (limited) return { error: limited };
  const parsed = EnquirySchema.safeParse({
    name: str(fd, "name"),
    phone: str(fd, "phone"),
    email: str(fd, "email"),
    message: str(fd, "message"),
    quantity: str(fd, "quantity"),
  });
  if (!parsed.success) return { fieldErrors: fieldErrors(parsed.error.issues) };
  const kind = (KINDS.includes(str(fd, "kind") as Enquiry["kind"]) ? str(fd, "kind") : "general") as Enquiry["kind"];
  const repo = await getRepo();
  const user = await getSessionUser();

  let sellerId: string | null = null;
  let listingId: string | null = null;
  let listingTitle = "";
  if (kind === "listing") {
    const l = await repo.getListing(str(fd, "listingId"));
    if (!l) return { error: "This listing is no longer available." };
    if (user && l.sellerId === user.id) return { error: "This is your own listing." };
    sellerId = l.sellerId;
    listingId = l.id;
    listingTitle = l.title;
  }

  await repo.createEnquiry({
    listingId,
    sellerId,
    buyerId: user?.id ?? null,
    name: parsed.data.name,
    phone: normaliseKePhone(parsed.data.phone)!,
    email: parsed.data.email || null,
    message: parsed.data.message,
    quantity: parsed.data.quantity || null,
    kind,
  });

  if (sellerId) {
    const seller = await repo.getProfile(sellerId);
    if (seller && !seller.isSample) {
      await sendEmail(
        await repo.emailFor(seller.id),
        `New Zarifa enquiry: ${listingTitle}`,
        `Hello ${sellerName(seller)},\n\n${parsed.data.name} sent an enquiry about "${listingTitle}".\n\n"${parsed.data.message}"\n\nView and reply: ${SITE_URL}/dashboard/enquiries`,
      );
    }
  } else {
    const s = await repo.getSettings();
    await sendEmail(s.contact.email, `New ${kind} enquiry on Zarifa`, `${parsed.data.name}: ${parsed.data.message}`);
  }
  revalidatePath("/dashboard", "layout");
  return {
    ok: true,
    message: kind === "listing" ? "Enquiry sent. The seller will contact you on the number you provided." : "Thank you. The Zarifa team will get back to you.",
  };
}

export async function setEnquiryStatusAction(fd: FormData) {
  const user = await requireUser();
  const repo = await getRepo();
  const e = await repo.getEnquiry(str(fd, "id"));
  const status = str(fd, "status") as EnquiryStatus;
  if (!e || !["new", "read", "replied", "closed"].includes(status)) return;
  if (e.sellerId !== user.id && user.profile.role !== "admin") return;
  await repo.setEnquiryStatus(e.id, status);
  revalidatePath("/dashboard", "layout");
  revalidatePath("/admin", "layout");
}
