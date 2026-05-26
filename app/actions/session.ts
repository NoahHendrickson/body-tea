"use server";

import { revalidatePath } from "next/cache";
import {
  toExerciseEntry,
  toSessionMessage,
  toSetsJson,
  toWorkoutLog,
} from "@/lib/data/mappers";
import {
  fetchLogById,
  fetchLogForDate,
  fetchLogs,
  fetchTodayLog,
  pickCanonicalLogRow,
  recomputeDayTitle,
  revalidateLogPaths,
} from "@/lib/data/workout-logs";
import {
  completeActiveSessions,
  ensureLogActive,
} from "@/lib/domain/session-lifecycle";
import { shouldPersistParsedEntries } from "@/lib/domain/parse-persistence";
import { parseWorkoutText } from "@/lib/parser";
import { getTodayDate, getUserAndClient } from "@/lib/supabase/auth-context";
import { inferMuscleGroups } from "@/lib/titles";
import type {
  ExerciseEntry,
  ParseResult,
  SessionMessage,
  Set,
  WorkoutLog,
  WorkoutLogWithDetails,
} from "@/lib/types";

export interface EditEntryData {
  name: string;
  sets: Set[];
}

export async function createSession(): Promise<WorkoutLog> {
  const { supabase, user } = await getUserAndClient();
  const date = await getTodayDate();

  const { data: existingRows, error: existingError } = await supabase
    .from("workout_logs")
    .select("*")
    .eq("user_id", user.id)
    .eq("date", date);

  if (existingError) throw existingError;

  const existing = pickCanonicalLogRow(existingRows ?? []);

  await completeActiveSessions(user.id);

  if (existing) {
    const { data, error } = await supabase
      .from("workout_logs")
      .update({ status: "active" })
      .eq("id", existing.id)
      .select()
      .single();

    if (error) throw error;

    await revalidateLogPaths(date, data.id);
    revalidatePath("/", "layout");
    return toWorkoutLog(data);
  }

  const { data, error } = await supabase
    .from("workout_logs")
    .insert({ user_id: user.id, date, status: "active", title: "Workout" })
    .select()
    .single();

  if (error) throw error;

  revalidatePath("/today");
  revalidatePath(`/log/${date}`);
  revalidatePath("/", "layout");

  return toWorkoutLog(data);
}

export async function startSession(logId: string): Promise<WorkoutLog> {
  const { supabase, user } = await getUserAndClient();

  await ensureLogActive(user.id, logId);

  const { data, error } = await supabase
    .from("workout_logs")
    .select("*")
    .eq("id", logId)
    .eq("user_id", user.id)
    .single();

  if (error) throw error;

  await revalidateLogPaths(data.date, data.id);
  return toWorkoutLog(data);
}

export async function finishSession(logId: string): Promise<WorkoutLog> {
  const { supabase, user } = await getUserAndClient();

  const { data, error } = await supabase
    .from("workout_logs")
    .update({ status: "completed" })
    .eq("id", logId)
    .eq("user_id", user.id)
    .select()
    .single();

  if (error) throw error;

  await supabase.from("session_messages").insert({
    workout_log_id: data.id,
    role: "system",
    raw_text: "Workout saved",
  });

  await recomputeDayTitle(logId);
  await revalidateLogPaths(data.date, data.id);
  return toWorkoutLog(data);
}

export async function sendMessage(
  logId: string,
  rawText: string
): Promise<{
  message: SessionMessage;
  parsed: ParseResult;
  entries: ExerciseEntry[];
}> {
  const { supabase, user } = await getUserAndClient();

  const { data: log, error: logError } = await supabase
    .from("workout_logs")
    .select("*")
    .eq("id", logId)
    .eq("user_id", user.id)
    .single();

  if (logError || !log) throw new Error("Session not found");

  if (log.status === "completed") {
    await ensureLogActive(user.id, logId);
  }

  const { data: message, error: messageError } = await supabase
    .from("session_messages")
    .insert({
      workout_log_id: logId,
      role: "user",
      raw_text: rawText,
    })
    .select()
    .single();

  if (messageError) throw messageError;

  const parsed = parseWorkoutText(rawText);
  const entries: ExerciseEntry[] = [];

  if (shouldPersistParsedEntries(parsed.confidence)) {
    for (const exercise of parsed.exercises) {
      const { data: entry, error: entryError } = await supabase
        .from("exercise_entries")
        .insert({
          workout_log_id: logId,
          session_message_id: message.id,
          name: exercise.name,
          muscle_groups: inferMuscleGroups(exercise.name),
          sets: toSetsJson(exercise.sets),
          source: "chat",
          parse_confidence: parsed.confidence,
        })
        .select()
        .single();

      if (entryError) throw entryError;
      entries.push(toExerciseEntry(entry));
    }

    await recomputeDayTitle(logId);
  }

  await revalidateLogPaths(log.date, logId);

  return {
    message: toSessionMessage(message),
    parsed,
    entries,
  };
}

export async function getLogs(): Promise<WorkoutLogWithDetails[]> {
  const { user } = await getUserAndClient();
  return fetchLogs(user.id);
}

export async function getLogById(
  logId: string
): Promise<WorkoutLogWithDetails | null> {
  const { user } = await getUserAndClient();
  return fetchLogById(logId, user.id);
}

export async function getLogForDate(
  date: string
): Promise<WorkoutLogWithDetails | null> {
  const { user } = await getUserAndClient();
  return fetchLogForDate(date, user.id);
}

/** @deprecated Use getLogForDate — one log per calendar day. */
export async function getLogsByDate(
  date: string
): Promise<WorkoutLogWithDetails[]> {
  const log = await getLogForDate(date);
  return log ? [log] : [];
}

export async function getTodayLog(): Promise<WorkoutLogWithDetails | null> {
  const { user } = await getUserAndClient();
  const date = await getTodayDate();
  return fetchTodayLog(user.id, date);
}

export async function editEntry(
  entryId: string,
  data: EditEntryData
): Promise<ExerciseEntry> {
  const { supabase } = await getUserAndClient();

  const { data: existing, error: fetchError } = await supabase
    .from("exercise_entries")
    .select("workout_log_id")
    .eq("id", entryId)
    .single();

  if (fetchError || !existing) {
    throw new Error("Entry not found");
  }

  const { data: updated, error } = await supabase
    .from("exercise_entries")
    .update({
      name: data.name,
      sets: toSetsJson(data.sets),
      muscle_groups: inferMuscleGroups(data.name),
      parse_confidence: 1,
    })
    .eq("id", entryId)
    .select()
    .single();

  if (error) throw error;

  await recomputeDayTitle(existing.workout_log_id);

  const { data: log } = await supabase
    .from("workout_logs")
    .select("date, id")
    .eq("id", existing.workout_log_id)
    .single();

  if (log) {
    await revalidateLogPaths(log.date, log.id);
  }

  return toExerciseEntry(updated);
}
