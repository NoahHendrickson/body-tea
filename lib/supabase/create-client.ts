import type { AppSupabaseClient } from "@/lib/supabase/types";
import { createServerClient } from "@supabase/ssr";
import { createBrowserClient } from "@supabase/ssr";
import type { Database } from "@/lib/supabase/database.types";

export function createTypedServerClient(
  url: string,
  key: string,
  options: Parameters<typeof createServerClient>[2]
): AppSupabaseClient {
  return createServerClient<Database>(url, key, options);
}

export function createTypedBrowserClient(
  url: string,
  key: string
): AppSupabaseClient {
  return createBrowserClient<Database>(url, key);
}
