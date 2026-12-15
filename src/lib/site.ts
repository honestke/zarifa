// NEXT_PUBLIC_SITE_URL wins (set it once you have a custom domain); on Vercel fall back to the project's production URL.
const vercelUrl = process.env.NEXT_PUBLIC_VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_PROJECT_PRODUCTION_URL;
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || (vercelUrl ? `https://${vercelUrl}` : "http://localhost:3000")
).replace(/\/$/, "");
export const SITE_NAME = "Zarifa";

/** A same-site path to send the user to after login, never another site ("//x", "/\x"). */
export const safeNext = (n: string | null | undefined, fallback: string) =>
  n && n.startsWith("/") && !n.startsWith("//") && !n.startsWith("/\\") ? n : fallback;
