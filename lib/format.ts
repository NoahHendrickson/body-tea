import type { ExerciseEntry, ParsedExercise, Set } from "@/lib/types";

export interface PastDayClause {
  verb: string;
  badge: string;
}

function stripDidPrefix(name: string): string {
  return name.replace(/^did\s+/i, "").trim();
}

function pluralizeExercise(name: string): string {
  const label = stripDidPrefix(name).toLowerCase();
  if (label.endsWith("s")) return label;
  if (label.endsWith("ch") || label.endsWith("sh") || label.endsWith("x")) {
    return `${label}es`;
  }
  if (label.endsWith("y") && !/[aeiou]y$/i.test(label)) {
    return `${label.slice(0, -1)}ies`;
  }
  return `${label}s`;
}

const CARDIO_VERBS: Record<string, string> = {
  run: "ran",
  ran: "ran",
  walk: "walked",
  walked: "walked",
  swim: "swam",
  swam: "swam",
  bike: "biked",
  biked: "biked",
  cycle: "cycled",
  cycled: "cycled",
  row: "rowed",
  rowed: "rowed",
};

function getCardioVerb(name: string): string | null {
  const key = stripDidPrefix(name).toLowerCase();
  return CARDIO_VERBS[key] ?? null;
}

export function formatPastDayClause(entry: Pick<ExerciseEntry, "name" | "sets">): PastDayClause | null {
  const first = entry.sets[0];
  if (!first) return null;

  const setCount = entry.sets.length;

  if (first.distance != null) {
    return {
      verb: getCardioVerb(entry.name) ?? stripDidPrefix(entry.name).toLowerCase(),
      badge: `${first.distance} ${first.distanceUnit ?? "miles"}`,
    };
  }

  if (first.reps != null && first.weight != null) {
    const exercise = pluralizeExercise(entry.name);
    const weight = `${first.weight} ${first.unit ?? "lb"}`;
    return {
      verb: "did",
      badge:
        setCount > 1
          ? `${setCount}×${first.reps} ${exercise} @ ${weight}`
          : `${first.reps} ${exercise} @ ${weight}`,
    };
  }

  if (first.reps != null) {
    const exercise = pluralizeExercise(entry.name);
    return {
      verb: "did",
      badge:
        setCount > 1
          ? `${setCount}×${first.reps} ${exercise}`
          : `${first.reps} ${exercise}`,
    };
  }

  if (first.duration != null) {
    const mins = Math.floor(first.duration / 60);
    return {
      verb: getCardioVerb(entry.name) ?? "did",
      badge: `${mins} min`,
    };
  }

  return {
    verb: "did",
    badge: stripDidPrefix(entry.name).toLowerCase(),
  };
}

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
