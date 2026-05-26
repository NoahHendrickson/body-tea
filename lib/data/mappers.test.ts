import { describe, expect, it } from "vitest";
import {
  toExerciseEntry,
  toSessionMessage,
  toWorkoutLog,
} from "@/lib/data/mappers";

const logRow = {
  id: "log-1",
  user_id: "user-1",
  date: "2026-05-25",
  title: "Chest Day",
  status: "active",
  created_at: "2026-05-25T12:00:00Z",
  updated_at: "2026-05-25T12:00:00Z",
};

const messageRow = {
  id: "msg-1",
  workout_log_id: "log-1",
  role: "user",
  raw_text: "3x12 bench 135",
  created_at: "2026-05-25T12:01:00Z",
};

const entryRow = {
  id: "entry-1",
  workout_log_id: "log-1",
  session_message_id: "msg-1",
  name: "Bench",
  muscle_groups: ["chest"],
  sets: [{ reps: 12, weight: 135, unit: "lb" }],
  source: "chat",
  parse_confidence: 0.85,
  created_at: "2026-05-25T12:01:01Z",
  updated_at: "2026-05-25T12:01:01Z",
};

describe("toWorkoutLog", () => {
  it("narrows status to active or completed", () => {
    expect(toWorkoutLog(logRow).status).toBe("active");
  });

  it("rejects invalid status values", () => {
    expect(() => toWorkoutLog({ ...logRow, status: "paused" })).toThrow(
      "Invalid workout status"
    );
  });
});

describe("toSessionMessage", () => {
  it("narrows role to user or system", () => {
    expect(toSessionMessage(messageRow).role).toBe("user");
  });
});

describe("toExerciseEntry", () => {
  it("parses JSONB sets into typed Set objects", () => {
    const entry = toExerciseEntry(entryRow);
    expect(entry.sets).toEqual([{ reps: 12, weight: 135, unit: "lb" }]);
    expect(entry.source).toBe("chat");
  });

  it("returns empty sets for invalid JSONB", () => {
    const entry = toExerciseEntry({ ...entryRow, sets: [{ weight: "heavy" }] });
    expect(entry.sets).toEqual([]);
  });
});
