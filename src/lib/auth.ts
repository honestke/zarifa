import "server-only";
import { SITE_URL } from "./site";
import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createHmac, randomBytes, randomUUID, scryptSync, timingSafeEqual } from "crypto";
import { promises as fs } from "fs";
import path from "path";
import { BACKEND } from "./backend";
import { getRepo } from "./db";
import { DATA_DIR, loadDb, saveDb } from "./db/local";
import type { Profile, Role, SellerType, SessionUser } from "./types";

const COOKIE = "zarifa_session";
const MAX_AGE = 60 * 60 * 24 * 30;

// ---------------------------------------------------------------- local auth
async function secret() {
  if (process.env.SESSION_SECRET) return process.env.SESSION_SECRET;
  const file = path.join(DATA_DIR, "session-secret");
  try {
    return await fs.readFile(file, "utf8");
  } catch {
    const s = randomBytes(32).toString("hex");
    await fs.mkdir(DATA_DIR, { recursive: true });
    await fs.writeFile(file, s);
    return s;
  }
}

const sign = (payload: string, key: string) => createHmac("sha256", key).update(payload).digest("base64url");

async function setLocalSession(userId: string) {
  const exp = Date.now() + MAX_AGE * 1000;
  const payload = `${userId}.${exp}`;
  (await cookies()).set(COOKIE, `${payload}.${sign(payload, await secret())}`, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: MAX_AGE,
  });
}

async function readLocalSession(): Promise<string | null> {
  const raw = (await cookies()).get(COOKIE)?.value;
  if (!raw) return null;
  const parts = raw.split(".");
  if (parts.length !== 3) return null;
  const [id, exp, sig] = parts;
  const expected = sign(`${id}.${exp}`, await secret());
  if (sig.length !== expected.length || !timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) return null;
  if (Number(exp) < Date.now()) return null;
  return id;
}

const hashPassword = (pw: string, salt: string) => scryptSync(pw, salt, 64).toString("hex");

// ---------------------------------------------------------------- public API
export const getSessionUser = cache(async (): Promise<SessionUser | null> => {
  if (BACKEND === "local") {
    const id = await readLocalSession();
    if (!id) return null;
    const profile = await (await getRepo()).getProfile(id);
    return profile ? { id, email: profile.email, profile } : null;
  }
  const { createSupabaseServer } = await import("./supabase/server");
  const sb = await createSupabaseServer();
  const { data } = await sb.auth.getUser();
  if (!data.user) return null;
  const profile = await (await getRepo()).getProfile(data.user.id);
  return profile ? { id: data.user.id, email: data.user.email ?? profile.email, profile } : null;
});

export type SignUpInput = {
  email: string;
  password: string;
  displayName: string;
  role: Exclude<Role, "admin">;
  sellerType: SellerType | null;
  businessName: string | null;
};

/** Returns an error message, or null on success. `needsConfirmation` when Supabase emails a link. */
export async function signUp(i: SignUpInput): Promise<{ error: string | null; needsConfirmation?: boolean }> {
  const email = i.email.trim().toLowerCase();
  if (BACKEND === "local") {
    const db = await loadDb();
    if (db.users.some((u) => u.email === email)) return { error: "An account with this email already exists." };
    const id = randomUUID();
    const salt = randomBytes(16).toString("hex");
    db.users.push({ id, email, salt, passwordHash: hashPassword(i.password, salt) });
    const profile: Profile = {
      id,
      email,
      role: i.role,
      displayName: i.displayName,
      sellerType: i.role === "seller" ? i.sellerType : null,
      businessName: i.businessName,
      bio: null,
      avatarUrl: null,
      phone: null,
      whatsapp: null,
      county: null,
      subCounty: null,
      town: null,
      verified: false,
      verificationRequested: false,
      suspended: false,
      isSample: false,
      createdAt: new Date().toISOString(),
    };
    db.profiles.push(profile);
    await saveDb();
    await setLocalSession(id);
    return { error: null };
  }
  const { createSupabaseServer } = await import("./supabase/server");
  const sb = await createSupabaseServer();
  const { data, error } = await sb.auth.signUp({
    email,
    password: i.password,
    options: {
      emailRedirectTo: `${SITE_URL}/auth/confirm?next=${encodeURIComponent("/dashboard/profile?welcome=1")}`,
      data: { display_name: i.displayName, role: i.role, seller_type: i.sellerType ?? "", business_name: i.businessName ?? "" },
    },
  });
  if (error) return { error: error.message };
  return { error: null, needsConfirmation: !data.session };
}

export async function signIn(emailRaw: string, password: string): Promise<string | null> {
  const email = emailRaw.trim().toLowerCase();
  if (BACKEND === "local") {
    const db = await loadDb();
    const u = db.users.find((x) => x.email === email);
    if (!u) return "Incorrect email or password.";
    const a = Buffer.from(hashPassword(password, u.salt), "hex");
    const b = Buffer.from(u.passwordHash, "hex");
    if (a.length !== b.length || !timingSafeEqual(a, b)) return "Incorrect email or password.";
    await setLocalSession(u.id);
    return null;
  }
  const { createSupabaseServer } = await import("./supabase/server");
  const { error } = await (await createSupabaseServer()).auth.signInWithPassword({ email, password });
  return error ? "Incorrect email or password." : null;
}

export async function signOut() {
  if (BACKEND === "local") {
    (await cookies()).delete(COOKIE);
    return;
  }
  const { createSupabaseServer } = await import("./supabase/server");
  await (await createSupabaseServer()).auth.signOut();
}

/** Guards for pages and actions. */
export async function requireUser(next = "/dashboard") {
  const u = await getSessionUser();
  if (!u) redirect(`/login?next=${encodeURIComponent(next)}`);
  if (u.profile.suspended) redirect("/login?suspended=1");
  return u;
}

export async function requireSeller(next = "/dashboard") {
  const u = await requireUser(next);
  if (u.profile.role !== "seller" && u.profile.role !== "admin") redirect("/sell?become=1");
  return u;
}

export async function requireAdmin() {
  const u = await requireUser("/admin");
  if (u.profile.role !== "admin") redirect("/dashboard");
  return u;
}
