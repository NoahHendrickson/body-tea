import type { ParsedExercise } from "@/lib/types";
import { buildWeightedSets } from "@/lib/sets";

function titleCase(str: string): string {
  return str
    .split(/\s+/)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
    .join(" ");
}

export function parseWithRegex(text: string): ParsedExercise[] | null {
  const trimmed = text.trim();
  if (!trimmed) return null;

  // "3 sets of 12 at 70 lb dumbbell incline press"
  const setsOfMatch = trimmed.match(
    /^(\d+)\s+sets?\s+of\s+(\d+)\s+at\s+(\d+(?:\.\d+)?)\s*(lb|kg|lbs|pounds?|kgs?|kilos?)?\s+(.+)$/i
  );
  if (setsOfMatch) {
    const [, setCount, reps, weight, unitRaw, exercise] = setsOfMatch;
    const unit = unitRaw?.toLowerCase().startsWith("k") ? "kg" : "lb";
    return [
      {
        name: titleCase(exercise.trim()),
        sets: buildWeightedSets(Number(setCount), Number(reps), Number(weight), unit),
      },
    ];
  }

  // "3x12 bench press 135" — weight at end
  const shorthandEndWeight = trimmed.match(
    /^(\d+)\s*[x×]\s*(\d+)\s+(.+?)\s+(\d+(?:\.\d+)?)\s*(lb|kg|lbs|pounds?|kgs?|kilos?)?$/i
  );
  if (shorthandEndWeight) {
    const [, setCount, reps, exercise, weight, unitRaw] = shorthandEndWeight;
    const unit = unitRaw?.toLowerCase().startsWith("k") ? "kg" : "lb";
    return [
      {
        name: titleCase(exercise.trim()),
        sets: buildWeightedSets(Number(setCount), Number(reps), Number(weight), unit),
      },
    ];
  }

  // "3x12 @ 70 incline press"
  const shorthandAtWeight = trimmed.match(
    /^(\d+)\s*[x×]\s*(\d+)\s*@\s*(\d+(?:\.\d+)?)\s*(lb|kg|lbs|pounds?|kgs?|kilos?)?\s+(.+)$/i
  );
  if (shorthandAtWeight) {
    const [, setCount, reps, weight, unitRaw, exercise] = shorthandAtWeight;
    const unit = unitRaw?.toLowerCase().startsWith("k") ? "kg" : "lb";
    return [
      {
        name: titleCase(exercise.trim()),
        sets: buildWeightedSets(Number(setCount), Number(reps), Number(weight), unit),
      },
    ];
  }

  // "bench 135 for 5" or "bench press 135 for 5"
  const forRepsMatch = trimmed.match(
    /^(.+?)\s+(\d+(?:\.\d+)?)\s*(?:lb|kg|lbs|pounds?|kgs?|kilos?)?\s+for\s+(\d+)$/i
  );
  if (forRepsMatch) {
    const [, exercise, weight, reps] = forRepsMatch;
    return [
      {
        name: titleCase(exercise.trim()),
        sets: [{ reps: Number(reps), weight: Number(weight), unit: "lb" }],
      },
    ];
  }

  // "4 mile run" / "4 miles run"
  const runMatch = trimmed.match(
    /^(\d+(?:\.\d+)?)\s*(mile|miles|km|kilometers?)\s+(run|jog|walk|cycle|bike)?$/i
  );
  if (runMatch) {
    const [, distance, unitRaw, activity] = runMatch;
    const distanceUnit = unitRaw.toLowerCase().startsWith("k") ? "km" : "miles";
    const name = activity ? titleCase(activity) : "Run";
    return [
      {
        name,
        sets: [{ distance: Number(distance), distanceUnit }],
      },
    ];
  }

  // "50 ab crunches"
  const repsOnlyMatch = trimmed.match(/^(\d+)\s+(.+)$/);
  if (repsOnlyMatch) {
    const [, reps, exercise] = repsOnlyMatch;
    if (!/^\d/.test(exercise.trim())) {
      return [
        {
          name: titleCase(exercise.trim()),
          sets: [{ reps: Number(reps) }],
        },
      ];
    }
  }

  return null;
}
