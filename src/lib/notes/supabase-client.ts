import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const ENV_SUPABASE_URL = (process.env.NEXT_PUBLIC_SUPABASE_URL || "").trim();
const ENV_SUPABASE_ANON_KEY = (
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ""
).trim();

let cachedClient: SupabaseClient | null = null;

export function hasEnvSupabaseConfig(): boolean {
  return Boolean(
    ENV_SUPABASE_URL &&
    ENV_SUPABASE_ANON_KEY &&
    ENV_SUPABASE_URL.startsWith("https://"),
  );
}

export function getSupabaseBrowserClient(): SupabaseClient | null {
  if (typeof window === "undefined" || !hasEnvSupabaseConfig()) return null;

  if (cachedClient) {
    return cachedClient;
  }

  cachedClient = createClient(
    ENV_SUPABASE_URL.replace(/\/+$/, ""),
    ENV_SUPABASE_ANON_KEY,
    {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
        storageKey: "shareme:supabase-auth",
      },
    },
  );

  return cachedClient;
}
