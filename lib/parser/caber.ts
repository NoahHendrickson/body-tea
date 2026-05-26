import type { ParsedExercise, Set } from "@/lib/types";

interface CaberSet {
  reps?: number;
  weight?: number;
  unit?: string;
  distance?: number;
  time?: number;
}

interface CaberActivity {
  name: string;
  sets: CaberSet[];
}

function normalizeCaberSet(set: CaberSet): Set {
  const normalized: Set = {};

  if (set.reps != null) normalized.reps = set.reps;
  if (set.weight != null) normalized.weight = set.weight;
  if (set.unit === "lb" || set.unit === "kg") normalized.unit = set.unit;
  if (set.distance != null) {
    normalized.distance = set.distance;
    normalized.distanceUnit = "miles";
  }
  if (set.time != null) normalized.duration = set.time;

  return normalized;
}

export function parseWithCaber(text: string): ParsedExercise[] | null {
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const caber = require("caber") as {
      parse: (data: string, unit?: string) => CaberActivity[];
    };
    const activities = caber.parse(text.trim());

    if (!activities?.length) return null;

    const exercises: ParsedExercise[] = activities
      .filter((a) => a.name && a.sets?.length)
      .map((a) => ({
        name: a.name,
        sets: a.sets.map(normalizeCaberSet),
      }));

    return exercises.length ? exercises : null;
  } catch {
    return null;
  }
}
