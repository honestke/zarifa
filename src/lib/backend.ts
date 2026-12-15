export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";

/** Supabase is used whenever its keys are configured; otherwise the local JSON backend. */
export const BACKEND: "supabase" | "local" = SUPABASE_URL && SUPABASE_ANON_KEY ? "supabase" : "local";

/**
 * Hosted without Supabase (e.g. a Vercel preview): the local backend writes to the
 * server's temporary disk, so accounts and listings can disappear at any time.
 */
export const EPHEMERAL = BACKEND === "local" && !!process.env.VERCEL;
