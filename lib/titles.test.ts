import { describe, expect, it } from "vitest";
import { generateDayTitle } from "./titles";
import type { ExerciseEntry } from "./types";

function entry(name: string): ExerciseEntry {
  return {
    id: "1",
    workout_log_id: "log-1",
    session_message_id: null,
    name,
    muscle_groups: [],
    sets: [],
    source: "chat",
    parse_confidence: 0.9,
    created_at: "2025-01-01T00:00:00Z",
    updated_at: "2025-01-01T00:00:00Z",
  };
}

describe("generateDayTitle", () => {
  it("returns Workout when there are no entries", () => {
    expect(generateDayTitle([])).toBe("Workout");
  });

  it("returns a single-category day title", () => {
    expect(generateDayTitle([entry("Bench Press")])).toBe("Chest Day");
  });

  it("joins two categories with and", () => {
    expect(generateDayTitle([entry("Bench Press"), entry("4 mile run")])).toBe(
      "Chest and Cardio Day"
    );
  });

  it("joins three or more categories with commas and and", () => {
    expect(
      generateDayTitle([
        entry("Bench Press"),
        entry("Ab Crunch"),
        entry("4 mile run"),
      ])
    ).toBe("Chest, Abs, and Cardio Day");
  });
});
