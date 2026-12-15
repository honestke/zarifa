import "server-only";
import { cache } from "react";
import { BACKEND } from "../backend";
import { localRepo } from "./local";
import type { Repo } from "./repo";

/** Request-scoped repository (Supabase client carries the user's session for RLS). */
export const getRepo = cache(async (): Promise<Repo> => {
  if (BACKEND === "local") return localRepo;
  const [{ createSupabaseServer }, { supabaseRepo }] = await Promise.all([
    import("../supabase/server"),
    import("./supabase"),
  ]);
  return supabaseRepo(await createSupabaseServer());
});
