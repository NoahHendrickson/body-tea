import { beforeEach, describe, expect, it, vi } from "vitest";

const {
  revalidateLogPaths,
  recomputeDayTitle,
  ensureLogActive,
  mockFrom,
  mockSupabase,
} = vi.hoisted(() => {
  const revalidateLogPaths = vi.fn();
  const recomputeDayTitle = vi.fn();
  const ensureLogActive = vi.fn();
  const mockFrom = vi.fn();
  const mockSupabase = { from: mockFrom };

  return {
    revalidateLogPaths,
    recomputeDayTitle,
    ensureLogActive,
    mockFrom,
    mockSupabase,
  };
});

vi.mock("next/cache", () => ({
  revalidatePath: vi.fn(),
}));

vi.mock("@/lib/supabase/auth-context", () => ({
  getUserAndClient: vi.fn(),
  getTodayDate: vi.fn(),
}));

vi.mock("@/lib/domain/session-lifecycle", () => ({
  completeActiveSessions: vi.fn(),
  ensureLogActive,
}));

vi.mock("@/lib/data/workout-logs", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/data/workout-logs")>();
  return {
    ...actual,
    revalidateLogPaths,
    recomputeDayTitle,
  };
});

import { getUserAndClient } from "@/lib/supabase/auth-context";
import { sendMessage } from "@/app/actions/session";

const user = { id: "user-1" };

const logRow = {
  id: "log-1",
  user_id: "user-1",
  date: "2026-05-25",
  title: "Workout",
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

function mockQuery(result: { data?: unknown; error?: unknown }) {
  const terminal = {
    single: vi.fn().mockResolvedValue(result),
    maybeSingle: vi.fn().mockResolvedValue(result),
  };

  return {
    select: vi.fn().mockReturnThis(),
    eq: vi.fn().mockReturnThis(),
    insert: vi.fn().mockReturnValue({
      select: vi.fn().mockReturnValue(terminal),
    }),
    update: vi.fn().mockReturnValue({
      eq: vi.fn().mockReturnValue({
        select: vi.fn().mockReturnValue(terminal),
      }),
    }),
    ...terminal,
  };
}

describe("sendMessage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(getUserAndClient).mockResolvedValue({
      supabase: mockSupabase as never,
      user: user as never,
    });
  });

  it("persists parsed entries when confidence is high enough", async () => {
    mockFrom.mockImplementation((table: string) => {
      if (table === "workout_logs") {
        return mockQuery({ data: logRow, error: null });
      }
      if (table === "session_messages") {
        return mockQuery({ data: messageRow, error: null });
      }
      if (table === "exercise_entries") {
        return mockQuery({ data: entryRow, error: null });
      }
      throw new Error(`Unexpected table ${table}`);
    });

    const result = await sendMessage("log-1", "3x12 bench 135");

    expect(result.entries).toHaveLength(1);
    expect(result.entries[0].name).toBe("Bench");
    expect(recomputeDayTitle).toHaveBeenCalledWith("log-1");
    expect(revalidateLogPaths).toHaveBeenCalledWith("2026-05-25", "log-1");
  });

  it("skips entry inserts when confidence is too low", async () => {
    mockFrom.mockImplementation((table: string) => {
      if (table === "workout_logs") {
        return mockQuery({ data: logRow, error: null });
      }
      if (table === "session_messages") {
        return mockQuery({
          data: {
            ...messageRow,
            raw_text: "maybe bench idk",
          },
          error: null,
        });
      }
      throw new Error(`Unexpected table ${table}`);
    });

    const result = await sendMessage("log-1", "maybe bench idk");

    expect(result.message.raw_text).toBe("maybe bench idk");
    expect(result.entries).toHaveLength(0);
    expect(recomputeDayTitle).not.toHaveBeenCalled();
  });

  it("reactivates completed logs before sending", async () => {
    mockFrom.mockImplementation((table: string) => {
      if (table === "workout_logs") {
        return mockQuery({
          data: { ...logRow, status: "completed" },
          error: null,
        });
      }
      if (table === "session_messages") {
        return mockQuery({ data: messageRow, error: null });
      }
      if (table === "exercise_entries") {
        return mockQuery({ data: entryRow, error: null });
      }
      throw new Error(`Unexpected table ${table}`);
    });

    await sendMessage("log-1", "3x12 bench 135");

    expect(ensureLogActive).toHaveBeenCalledWith("user-1", "log-1");
  });
});
