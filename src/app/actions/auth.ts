"use server";

import { redirect } from "next/navigation";
import { safeNext } from "@/lib/site";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getSessionUser, signIn, signOut, signUp } from "@/lib/auth";
import { getRepo } from "@/lib/db";
import { throttle } from "@/lib/throttle";
import { type ActionState, fieldErrors, str } from "./shared";


export async function loginAction(_: ActionState, fd: FormData): Promise<ActionState> {
  const email = str(fd, "email");
  const password = String(fd.get("password") ?? "");
  if (!email || !password) return { error: "Enter your email and password." };
  // Per address, and per account so a botnet cannot guess one user's password.
  const limited = (await throttle("login")) ?? (await throttle("login", email.toLowerCase()));
  if (limited) return { error: limited };
  const err = await signIn(email, password);
  if (err) return { error: err };
  const u = await getSessionUser();
  revalidatePath("/", "layout");
  const fallback = u?.profile.role === "admin" ? "/admin" : u?.profile.role === "seller" ? "/dashboard" : "/marketplace";
  redirect(safeNext(str(fd, "next"), fallback));
}

const RegisterSchema = z
  .object({
    displayName: z.string().min(2, "Enter your name.").max(80),
    email: z.email("Enter a valid email address."),
    password: z.string().min(8, "Use at least 8 characters."),
    role: z.enum(["buyer", "seller"]),
    sellerType: z.enum(["individual", "business"]).nullable(),
    businessName: z.string().max(100).nullable(),
  })
  .refine((v) => v.role !== "seller" || v.sellerType, { path: ["sellerType"], message: "Choose individual farmer or business." })
  .refine((v) => v.sellerType !== "business" || (v.businessName && v.businessName.length >= 2), {
    path: ["businessName"],
    message: "Enter your business name.",
  });

export async function registerAction(_: ActionState, fd: FormData): Promise<ActionState> {
  const limited = await throttle("register");
  if (limited) return { error: limited };
  const parsed = RegisterSchema.safeParse({
    displayName: str(fd, "displayName"),
    email: str(fd, "email"),
    password: String(fd.get("password") ?? ""),
    role: str(fd, "role") || "buyer",
    sellerType: str(fd, "sellerType") || null,
    businessName: str(fd, "businessName") || null,
  });
  if (!parsed.success) return { fieldErrors: fieldErrors(parsed.error.issues) };
  if (!fd.get("terms")) return { fieldErrors: { terms: "Please accept the marketplace rules." } };
  const res = await signUp(parsed.data);
  if (res.error) return { error: res.error };
  if (res.needsConfirmation) return { ok: true, message: "Check your email to confirm your account, then log in." };
  revalidatePath("/", "layout");
  redirect(parsed.data.role === "seller" ? "/dashboard/profile?welcome=1" : safeNext(str(fd, "next"), "/marketplace"));
}

export async function logoutAction() {
  await signOut();
  revalidatePath("/", "layout");
  redirect("/");
}

/** Lets a signed-in buyer start selling. */
export async function becomeSellerAction(fd: FormData) {
  const u = await getSessionUser();
  if (!u) redirect("/register?role=seller");
  const sellerType = str(fd, "sellerType") === "business" ? "business" : "individual";
  await (await getRepo()).updateProfile(u.id, { role: "seller", sellerType, businessName: str(fd, "businessName") || null });
  revalidatePath("/", "layout");
  redirect("/dashboard/profile?welcome=1");
}
