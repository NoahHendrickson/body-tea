import { revalidatePath } from "next/cache";
import {
  toExerciseEntry,
  toSessionMessage,
  toWorkoutLog,
} from "@/lib/data/mappers";
import { generateDayTitle } from "@/lib/titles";
import { createClient } from "@/lib/supabase/server";
import type {
  ExerciseEntryRow,
  SessionMessageRow,
  WorkoutLogRow,
} from "@/lib/supabase/types";
import type { WorkoutLogWithDetails } from "@/lib/types";

export function pickCanonicalLogRow(
  logs: WorkoutLogRow[]
): WorkoutLogRow | null {
  if (!logs.length) return null;

  return [...logs].sort((a, b) => {
    if (a.status === "active" && b.status !== "active") return -1;
    if (b.status === "active" && a.status !== "active") return 1;
    return (
      new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    );
  })[0];
}

export function assembleLogDetails(
  logs: WorkoutLogRow[],
  messages: SessionMessageRow[],
  entries: ExerciseEntryRow[]
): Map<string, WorkoutLogWithDetails> {
  const result = new Map<string, WorkoutLogWithDetails>();

  for (const log of logs) {
    const workoutLog = toWorkoutLog(log);
    result.set(log.id, {
      ...workoutLog,
      session_messages: messages
        .filter((message) => message.workout_log_id === log.id)
        .map(toSessionMessage),
      exercise_entries: entries
        .filter((entry) => entry.workout_log_id === log.id)
        .map(toExerciseEntry),
    });
  }

  return result;
}

export async function attachLogDetails(
  logIds: string[]
): Promise<Map<string, WorkoutLogWithDetails>> {
  if (!logIds.length) return new Map();

  const supabase = await createClient();

  const [{ data: logs }, { data: messages }, { data: entries }] =
    await Promise.all([
      supabase.from("workout_logs").select("*").in("id", logIds),
      supabase
        .from("session_messages")
        .select("*")
        .in("workout_log_id", logIds)
        .order("created_at", { ascending: true }),
      supabase
        .from("exercise_entries")
        .select("*")
        .in("workout_log_id", logIds)
        .order("created_at", { ascending: true }),
    ]);

  return assembleLogDetails(logs ?? [], messages ?? [], entries ?? []);
}

export async function revalidateLogPaths(date: string, logId: string) {
  revalidatePath("/today");
  revalidatePath(`/log/${date}`);
  revalidatePath(`/session/${logId}`);
}

export async function recomputeDayTitle(logId: string) {
  const supabase = await createClient();

  const { data: entries } = await supabase
    .from("exercise_entries")
    .select("*")
    .eq("workout_log_id", logId)
    .order("created_at", { ascending: true });

  const title = generateDayTitle((entries ?? []).map(toExerciseEntry));

  await supabase.from("workout_logs").update({ title }).eq("id", logId);
}

export async function fetchLogById(
  logId: string,
  userId: string
): Promise<WorkoutLogWithDetails | null> {
  const supabase = await createClient();

  const { data: log, error } = await supabase
    .from("workout_logs")
    .select("*")
    .eq("id", logId)
    .eq("user_id", userId)
    .maybeSingle();

  if (error) throw error;
  if (!log) return null;

  const details = await attachLogDetails([log.id]);
  return details.get(log.id) ?? null;
}

export async function fetchLogForDate(
  date: string,
  userId: string
): Promise<WorkoutLogWithDetails | null> {
  const supabase = await createClient();

  const { data: logs, error } = await supabase
    .from("workout_logs")
    .select("*")
    .eq("user_id", userId)
    .eq("date", date)
    .order("created_at", { ascending: false });

  if (error) throw error;

  const log = pickCanonicalLogRow(logs ?? []);
  if (!log) return null;

  const details = await attachLogDetails([log.id]);
  return details.get(log.id) ?? null;
}

export async function fetchLogs(userId: string): Promise<WorkoutLogWithDetails[]> {
  const supabase = await createClient();

  const { data: logs, error } = await supabase
    .from("workout_logs")
    .select("*")
    .eq("user_id", userId)
    .order("date", { ascending: false })
    .order("created_at", { ascending: false });

  if (error) throw error;
  if (!logs?.length) return [];

  const details = await attachLogDetails(logs.map((log) => log.id));
  return logs.map((log) => {
    const detailed = details.get(log.id);
    if (!detailed) {
      throw new Error(`Missing details for workout log ${log.id}`);
    }
    return detailed;
  });
}

export async function fetchTodayLog(
  userId: string,
  date: string
): Promise<WorkoutLogWithDetails | null> {
  return fetchLogForDate(date, userId);
}
