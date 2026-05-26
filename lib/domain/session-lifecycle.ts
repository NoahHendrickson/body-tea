import { createClient } from "@/lib/supabase/server";

export async function completeActiveSessions(userId: string) {
  const supabase = await createClient();
  await supabase
    .from("workout_logs")
    .update({ status: "completed" })
    .eq("user_id", userId)
    .eq("status", "active");
}

export async function reactivateLog(logId: string) {
  const supabase = await createClient();
  await supabase
    .from("workout_logs")
    .update({ status: "active" })
    .eq("id", logId);
}

/** Ensures the target log is active, completing any other active sessions first. */
export async function ensureLogActive(userId: string, logId: string) {
  await completeActiveSessions(userId);
  await reactivateLog(logId);
}
