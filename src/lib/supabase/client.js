import { createBrowserClient } from "@supabase/ssr";

let browserClientInstance = null;

const PLACEHOLDER_KEY = "sb_publishable_placeholder_replace_with_your_supabase_anon_key";

export function createClient() {
  const supabaseUrl =
    process.env.NEXT_PUBLIC_SUPABASE_URL ||
    "https://eyzhydkphlhehzmrzphr.supabase.co";
  const supabaseKey =
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    PLACEHOLDER_KEY;

  if (!browserClientInstance) {
    browserClientInstance = createBrowserClient(supabaseUrl, supabaseKey);
  }
  return browserClientInstance;
}

export function isSupabaseConfigured() {
  const key =
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  return Boolean(
    key &&
    key.trim().length > 10 &&
    !key.includes("placeholder")
  );
}
