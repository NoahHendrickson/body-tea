import { z } from "zod";
import { SetSchema } from "@/lib/parser/schema";
import type {
  ExerciseEntryRow,
  SessionMessageRow,
  WorkoutLogRow,
} from "@/lib/supabase/types";
import type {
  ExerciseEntry,
  SessionMessage,
  Set,
  WorkoutLog,
  WorkoutStatus,
} from "@/lib/types";
import type { Json } from "@/lib/supabase/database.types";

const SetsSchema = z.array(SetSchema);

function parseSets(value: Json): Set[] {
  const parsed = SetsSchema.safeParse(value);
  return parsed.success ? parsed.data : [];
}

function toWorkoutStatus(status: string): WorkoutStatus {
  if (status === "active" || status === "completed") {
    return status;
  }
  throw new Error(`Invalid workout status: ${status}`);
}

function toMessageRole(role: string): SessionMessage["role"] {
  if (role === "user" || role === "system") {
    return role;
  }
  throw new Error(`Invalid message role: ${role}`);
}

function toEntrySource(source: string): ExerciseEntry["source"] {
  if (source === "chat" || source === "strava" || source === "manual") {
    return source;
  }
  throw new Error(`Invalid entry source: ${source}`);
}

export function toWorkoutLog(row: WorkoutLogRow): WorkoutLog {
  return {
    ...row,
    status: toWorkoutStatus(row.status),
  };
}

export function toSessionMessage(row: SessionMessageRow): SessionMessage {
  return {
    ...row,
    role: toMessageRole(row.role),
  };
}

export function toExerciseEntry(row: ExerciseEntryRow): ExerciseEntry {
  return {
    ...row,
    sets: parseSets(row.sets),
    source: toEntrySource(row.source),
  };
}

export function toSetsJson(sets: Set[]): Json {
  return SetsSchema.parse(sets) as Json;
}
