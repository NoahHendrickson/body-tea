import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/supabase/database.types";

export type AppSupabaseClient = SupabaseClient<Database>;

export type WorkoutLogRow = Database["public"]["Tables"]["workout_logs"]["Row"];
export type WorkoutLogInsert =
  Database["public"]["Tables"]["workout_logs"]["Insert"];
export type ExerciseEntryRow =
  Database["public"]["Tables"]["exercise_entries"]["Row"];
export type ExerciseEntryInsert =
  Database["public"]["Tables"]["exercise_entries"]["Insert"];
export type SessionMessageRow =
  Database["public"]["Tables"]["session_messages"]["Row"];
export type SessionMessageInsert =
  Database["public"]["Tables"]["session_messages"]["Insert"];
