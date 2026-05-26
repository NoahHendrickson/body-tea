import { describe, expect, it } from "vitest";
import {
  countPersistedExercises,
  shouldPersistParsedEntries,
} from "@/lib/domain/parse-persistence";
import { PARSE_CONFIDENCE_THRESHOLD } from "@/lib/parser/constants";

describe("shouldPersistParsedEntries", () => {
  it("persists at or above the confidence threshold", () => {
    expect(shouldPersistParsedEntries(PARSE_CONFIDENCE_THRESHOLD)).toBe(true);
    expect(shouldPersistParsedEntries(PARSE_CONFIDENCE_THRESHOLD + 0.1)).toBe(
      true
    );
  });

  it("skips persistence below the confidence threshold", () => {
    expect(shouldPersistParsedEntries(PARSE_CONFIDENCE_THRESHOLD - 0.01)).toBe(
      false
    );
    expect(shouldPersistParsedEntries(0.2)).toBe(false);
  });
});

describe("countPersistedExercises", () => {
  it("returns zero exercises when confidence is too low", () => {
    expect(
      countPersistedExercises({
        confidence: 0.2,
        exercises: [{ name: "Bench", sets: [{ reps: 12 }] }],
      })
    ).toBe(0);
  });

  it("returns exercise count when confidence is high enough", () => {
    expect(
      countPersistedExercises({
        confidence: 0.85,
        exercises: [
          { name: "Bench", sets: [{ reps: 12 }] },
          { name: "Squat", sets: [{ reps: 5 }] },
        ],
      })
    ).toBe(2);
  });
});
