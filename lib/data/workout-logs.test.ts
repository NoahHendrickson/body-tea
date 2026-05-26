import { describe, expect, it } from "vitest";
import { assembleLogDetails, pickCanonicalLogRow } from "@/lib/data/workout-logs";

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

describe("pickCanonicalLogRow", () => {
  it("prefers the active log when multiple logs share a date", () => {
    const active = {
      ...logRow,
      id: "log-active",
      status: "active",
      created_at: "2026-05-25T10:00:00Z",
    };
    const completed = {
      ...logRow,
      id: "log-completed",
      status: "completed",
      created_at: "2026-05-25T12:00:00Z",
    };

    expect(pickCanonicalLogRow([completed, active])?.id).toBe("log-active");
  });

  it("falls back to the newest log when none are active", () => {
    const older = {
      ...logRow,
      id: "log-old",
      status: "completed",
      created_at: "2026-05-24T12:00:00Z",
    };
    const newer = {
      ...logRow,
      id: "log-new",
      status: "completed",
      created_at: "2026-05-25T12:00:00Z",
    };

    expect(pickCanonicalLogRow([older, newer])?.id).toBe("log-new");
  });
});

describe("assembleLogDetails", () => {
  it("joins messages and entries onto their workout log", () => {
    const details = assembleLogDetails([logRow], [messageRow], [entryRow]);
    const log = details.get("log-1");

    expect(log?.session_messages).toHaveLength(1);
    expect(log?.exercise_entries).toHaveLength(1);
    expect(log?.exercise_entries[0].sets[0].weight).toBe(135);
  });

  it("ignores rows belonging to other logs", () => {
    const details = assembleLogDetails(
      [logRow],
      [{ ...messageRow, id: "msg-2", workout_log_id: "log-2" }],
      [entryRow]
    );

    expect(details.get("log-1")?.session_messages).toHaveLength(0);
    expect(details.get("log-1")?.exercise_entries).toHaveLength(1);
  });
});
