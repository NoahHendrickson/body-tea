import { describe, expect, it } from "vitest";
import { PARSE_CONFIDENCE_THRESHOLD } from "./constants";
import { parseWorkoutText } from "./index";

describe("parseWorkoutText", () => {
  it('parses "3x12 bench 135"', () => {
    const result = parseWorkoutText("3x12 bench 135");
    expect(result.confidence).toBeGreaterThanOrEqual(PARSE_CONFIDENCE_THRESHOLD);
    expect(result.exercises[0].name.toLowerCase()).toContain("bench");
    expect(result.exercises[0].sets).toHaveLength(3);
    expect(result.exercises[0].sets[0].reps).toBe(12);
    expect(result.exercises[0].sets[0].weight).toBe(135);
  });

  it('parses "3 sets of 12 at 70 lb dumbbell incline press"', () => {
    const result = parseWorkoutText(
      "3 sets of 12 at 70 lb dumbbell incline press"
    );
    expect(result.confidence).toBeGreaterThanOrEqual(PARSE_CONFIDENCE_THRESHOLD);
    expect(result.exercises[0].name.toLowerCase()).toContain("incline");
    expect(result.exercises[0].sets).toHaveLength(3);
    expect(result.exercises[0].sets[0].weight).toBe(70);
  });

  it('parses "50 ab crunches"', () => {
    const result = parseWorkoutText("50 ab crunches");
    expect(result.confidence).toBeGreaterThanOrEqual(PARSE_CONFIDENCE_THRESHOLD);
    expect(result.exercises[0].name.toLowerCase()).toContain("crunch");
    expect(result.exercises[0].sets[0].reps).toBe(50);
  });

  it('parses "4 mile run"', () => {
    const result = parseWorkoutText("4 mile run");
    expect(result.confidence).toBeGreaterThanOrEqual(PARSE_CONFIDENCE_THRESHOLD);
    expect(result.exercises[0].name).toBe("Run");
    expect(result.exercises[0].sets[0].distance).toBe(4);
    expect(result.exercises[0].sets[0].distanceUnit).toBe("miles");
  });
});
