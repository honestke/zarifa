"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireUser } from "@/lib/auth";
import { getRepo } from "@/lib/db";
import { normaliseKePhone } from "@/lib/format";
import { findCounty } from "@/lib/kenya";
import { saveImages } from "@/lib/uploads";
import { throttle } from "@/lib/throttle";
import { type ActionState, fieldErrors, isBot, str } from "./shared";

const ProfileSchema = z.object({
  displayName: z.string().min(2, "Enter your name.").max(80),
  businessName: z.string().max(100),
  bio: z.string().max(1000),
  phone: z.string().refine((p) => p === "" || !!normaliseKePhone(p), "Enter a valid Kenyan phone number."),
  whatsapp: z.string().refine((p) => p === "" || !!normaliseKePhone(p), "Enter a valid Kenyan WhatsApp number."),
  county: z.string().refine((c) => c === "" || !!findCounty(c), "Choose a county."),
  subCounty: z.string().max(80),
  town: z.string().max(80),
});

export async function updateProfileAction(_: ActionState, fd: FormData): Promise<ActionState> {
  const user = await requireUser("/dashboard/profile");
  const parsed = ProfileSchema.safeParse({
    displayName: str(fd, "displayName"),
    businessName: str(fd, "businessName"),
    bio: str(fd, "bio"),
    phone: str(fd, "phone"),
    whatsapp: str(fd, "whatsapp"),
    county: str(fd, "county"),
    subCounty: str(fd, "subCounty"),
    town: str(fd, "town"),
  });
  if (!parsed.success) return { fieldErrors: fieldErrors(parsed.error.issues), error: "Please fix the highlighted fields." };
  const d = parsed.data;
  let avatarUrl = user.profile.avatarUrl;
  const file = fd.get("avatar");
  if (file instanceof File && file.size > 0) {
    try {
      [avatarUrl] = await saveImages([file], user.id);
    } catch (e) {
      return { fieldErrors: { avatar: (e as Error).message } };
    }
  }
  const sellerType = str(fd, "sellerType");
  await (await getRepo()).updateProfile(user.id, {
    displayName: d.displayName,
    businessName: d.businessName || null,
    bio: d.bio || null,
    phone: normaliseKePhone(d.phone),
    whatsapp: normaliseKePhone(d.whatsapp),
    county: d.county || null,
    subCounty: d.subCounty || null,
    town: d.town || null,
    avatarUrl,
    ...(user.profile.role !== "buyer" && (sellerType === "individual" || sellerType === "business") ? { sellerType } : {}),
  });
  revalidatePath("/", "layout");
  return { ok: true, message: "Profile saved." };
}

export async function requestVerificationAction() {
  const user = await requireUser();
  if (user.profile.role !== "seller" || user.profile.verified) return;
  await (await getRepo()).updateProfile(user.id, { verificationRequested: true });
  revalidatePath("/dashboard", "layout");
}

export async function contactAction(_: ActionState, fd: FormData): Promise<ActionState> {
  if (isBot(fd)) return { ok: true, message: "Message sent." };
  const limited = await throttle("contact");
  if (limited) return { error: limited };
  const parsed = z
    .object({
      name: z.string().min(2, "Enter your name.").max(80),
      email: z.union([z.literal(""), z.email("Enter a valid email.")]),
      phone: z.string().refine((p) => p === "" || !!normaliseKePhone(p), "Enter a valid Kenyan phone number."),
      subject: z.string().min(2, "Choose a subject.").max(120),
      message: z.string().min(10, "Write a little more (at least 10 characters).").max(4000),
    })
    .refine((v) => v.email || v.phone, { path: ["email"], message: "Give us an email or phone number to reply to." })
    .safeParse({ name: str(fd, "name"), email: str(fd, "email"), phone: str(fd, "phone"), subject: str(fd, "subject"), message: str(fd, "message") });
  if (!parsed.success) return { fieldErrors: fieldErrors(parsed.error.issues) };
  await (await getRepo()).createContactMessage({
    ...parsed.data,
    email: parsed.data.email || null,
    phone: normaliseKePhone(parsed.data.phone),
  });
  revalidatePath("/admin", "layout");
  return { ok: true, message: "Thank you — your message has been received." };
}

export async function subscribeAction(_: ActionState, fd: FormData): Promise<ActionState> {
  if (isBot(fd)) return { ok: true, message: "Subscribed." };
  const limited = await throttle("subscribe");
  if (limited) return { error: limited };
  const email = z.email().safeParse(str(fd, "email").toLowerCase());
  if (!email.success) return { error: "Enter a valid email address." };
  await (await getRepo()).subscribe(email.data);
  return { ok: true, message: "You're subscribed to Zarifa updates." };
}
