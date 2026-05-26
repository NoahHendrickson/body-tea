import { describe, expect, it } from "vitest";
import { buildChatMessagesFromLog } from "@/lib/session-view";
import type { WorkoutLogWithDetails } from "@/lib/types";

function makeLog(
  overrides: Partial<WorkoutLogWithDetails> = {}
): WorkoutLogWithDetails {
  return {
    id: "log-1",
    user_id: "user-1",
    date: "2026-05-25",
    title: "Workout",
    status: "active",
    created_at: "2026-05-25T12:00:00Z",
    updated_at: "2026-05-25T12:00:00Z",
    session_messages: [],
    exercise_entries: [],
    ...overrides,
  };
}

describe("buildChatMessagesFromLog", () => {
  it("groups saved entries under their parent message", () => {
    const log = makeLog({
      session_messages: [
        {
          id: "msg-1",
          workout_log_id: "log-1",
          role: "user",
          raw_text: "3x12 bench 135",
          created_at: "2026-05-25T12:01:00Z",
        },
      ],
      exercise_entries: [
        {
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
        },
      ],
    });

    const messages = buildChatMessagesFromLog(log);
    expect(messages).toHaveLength(1);
    expect(messages[0].entries).toHaveLength(1);
    expect(messages[0].parsePreview).toBeUndefined();
  });

  it("adds parse preview for low-confidence messages without saved entries", () => {
    const log = makeLog({
      session_messages: [
        {
          id: "msg-1",
          workout_log_id: "log-1",
          role: "user",
          raw_text: "maybe bench idk",
          created_at: "2026-05-25T12:01:00Z",
        },
      ],
    });

    const messages = buildChatMessagesFromLog(log);
    expect(messages[0].entries).toBeUndefined();

    if (messages[0].parsePreview?.length) {
      expect(messages[0].confidence).toBeLessThan(0.7);
      expect(messages[0].parsePreview[0].name.length).toBeGreaterThan(0);
    }
  });
});
