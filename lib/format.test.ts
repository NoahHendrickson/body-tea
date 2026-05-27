import { describe, expect, it } from "vitest";
import { formatPastDayClause } from "@/lib/format";

describe("formatPastDayClause", () => {
  it("formats distance and reps entries for past-day summary", () => {
    expect(
      formatPastDayClause({
        name: "ran",
        sets: [{ distance: 5, distanceUnit: "miles" }],
      })
    ).toEqual({ verb: "ran", badge: "5 miles" });

    expect(
      formatPastDayClause({
        name: "did pushup",
        sets: [{ reps: 20 }],
      })
    ).toEqual({ verb: "did", badge: "20 pushups" });
  });

  it("formats weighted exercises", () => {
    expect(
      formatPastDayClause({
        name: "Bench Press",
        sets: [
          { reps: 12, weight: 135, unit: "lb" },
          { reps: 12, weight: 135, unit: "lb" },
          { reps: 12, weight: 135, unit: "lb" },
        ],
      })
    ).toEqual({ verb: "did", badge: "3×12 bench press @ 135 lb" });
  });
});
