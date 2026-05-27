import { headers } from "next/headers";
import { getLocalDateString, getTimezoneFromCookie } from "@/lib/date";
import { createClient } from "@/lib/supabase/server";

export async function getOptionalUser() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return user;
}

export async function getUserAndClient() {
  const supabase = await createClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    throw new Error("Not authenticated");
  }

  return { supabase, user };
}

export async function getTodayDate(): Promise<string> {
  const headerStore = await headers();
  const timezone = getTimezoneFromCookie(headerStore.get("cookie"));
  return getLocalDateString(timezone);
}
