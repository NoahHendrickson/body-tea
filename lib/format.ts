import type { ParsedExercise, Set } from "@/lib/types";

export function formatSetSummary(set: Set): string {
  const parts: string[] = [];
  if (set.reps != null) parts.push(`${set.reps} reps`);
  if (set.weight != null) parts.push(`${set.weight} ${set.unit ?? "lb"}`);
  if (set.distance != null) parts.push(`${set.distance} ${set.distanceUnit ?? "miles"}`);
  if (set.duration != null) {
    const mins = Math.floor(set.duration / 60);
    parts.push(`${mins} min`);
  }
  return parts.join(" · ");
}

export function formatExerciseSummary(exercise: ParsedExercise, setCount?: number): string {
  const count = setCount ?? exercise.sets.length;
  const first = exercise.sets[0];
  if (!first) return exercise.name;

  if (first.reps != null && first.weight != null) {
    return `${exercise.name} · ${count}×${first.reps} @ ${first.weight} ${first.unit ?? "lb"}`;
  }
  if (first.reps != null && count > 1) {
    return `${exercise.name} · ${count}×${first.reps}`;
  }
  if (first.reps != null) {
    return `${exercise.name} · ${first.reps} reps`;
  }
  if (first.distance != null) {
    return `${exercise.name} · ${first.distance} ${first.distanceUnit ?? "miles"}`;
  }
  return exercise.name;
}

export function formatEntrySummary(
  name: string,
  sets: Set[]
): string {
  return formatExerciseSummary({ name, sets }, sets.length > 1 ? sets.length : undefined);
}
