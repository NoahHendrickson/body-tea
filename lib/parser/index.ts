import { parseWithCaber } from "./caber";
import { parseWithRegex } from "./regex";
import { ParsedWorkoutSchema } from "./schema";
import type { ParseResult } from "@/lib/types";

export { PARSE_CONFIDENCE_THRESHOLD } from "./constants";

function finalizeResult(exercises: ParseResult["exercises"], confidence: number): ParseResult {
  const candidate = { exercises, confidence };
  const validated = ParsedWorkoutSchema.safeParse(candidate);
  if (!validated.success) {
    return { exercises: [], confidence: 0.2 };
  }
  return validated.data;
}

export function parseWorkoutText(text: string): ParseResult {
  const trimmed = text.trim();
  if (!trimmed) {
    return { exercises: [], confidence: 0 };
  }

  const regexExercises = parseWithRegex(trimmed);
  if (regexExercises?.length) {
    return finalizeResult(regexExercises, 0.85);
  }

  const caberExercises = parseWithCaber(trimmed);
  if (caberExercises?.length) {
    return finalizeResult(caberExercises, 0.9);
  }

  return { exercises: [], confidence: 0.2 };
}
