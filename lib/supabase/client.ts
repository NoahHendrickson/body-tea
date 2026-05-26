import { createTypedBrowserClient } from "@/lib/supabase/create-client";

export function createClient() {
  return createTypedBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );
}
