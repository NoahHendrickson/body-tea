export type WorkoutStatus = "active" | "completed";

export type WeightUnit = "lb" | "kg";
export type DistanceUnit = "miles" | "km" | "m";

export interface Set {
  reps?: number;
  weight?: number;
  unit?: WeightUnit;
  distance?: number;
  distanceUnit?: DistanceUnit;
  duration?: number;
  rpe?: number;
}

export interface ExerciseEntry {
  id: string;
  workout_log_id: string;
  session_message_id: string | null;
  name: string;
  muscle_groups: string[] | null;
  sets: Set[];
  source: "chat" | "strava" | "manual";
  parse_confidence: number | null;
  created_at: string;
  updated_at: string;
}

export interface SessionMessage {
  id: string;
  workout_log_id: string;
  role: "user" | "system";
  raw_text: string;
  created_at: string;
}

export interface WorkoutLog {
  id: string;
  user_id: string;
  date: string;
  title: string | null;
  status: WorkoutStatus;
  created_at: string;
  updated_at: string;
}

export interface WorkoutLogWithDetails extends WorkoutLog {
  session_messages: SessionMessage[];
  exercise_entries: ExerciseEntry[];
}

export interface ParsedExercise {
  name: string;
  sets: Set[];
}

export interface ParseResult {
  exercises: ParsedExercise[];
  confidence: number;
}
