import { PARSE_CONFIDENCE_THRESHOLD } from "@/lib/parser/constants";
import type { ParseResult } from "@/lib/types";

export function shouldPersistParsedEntries(confidence: number): boolean {
  return confidence >= PARSE_CONFIDENCE_THRESHOLD;
}

export function countPersistedExercises(parsed: ParseResult): number {
  return shouldPersistParsedEntries(parsed.confidence)
    ? parsed.exercises.length
    : 0;
}
