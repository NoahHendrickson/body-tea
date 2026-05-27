import type { WorkoutLogWithDetails } from "@/lib/types";

export const mockWorkoutLogs: WorkoutLogWithDetails[] = [
  {
    id: "log-1",
    user_id: "user-1",
    date: "2025-10-10",
    title: "Chest, Abs, and Cardio Day",
    status: "active",
    created_at: "2025-10-10T08:00:00Z",
    updated_at: "2025-10-10T09:30:00Z",
    session_messages: [
      {
        id: "msg-1",
        workout_log_id: "log-1",
        role: "user",
        raw_text: "50 dumbbell incline presses",
        created_at: "2025-10-10T08:15:00Z",
      },
      {
        id: "msg-2",
        workout_log_id: "log-1",
        role: "user",
        raw_text: "50 ab crunches",
        created_at: "2025-10-10T08:45:00Z",
      },
      {
        id: "msg-3",
        workout_log_id: "log-1",
        role: "user",
        raw_text: "4 mile run",
        created_at: "2025-10-10T09:00:00Z",
      },
    ],
    exercise_entries: [
      {
        id: "entry-1",
        workout_log_id: "log-1",
        session_message_id: "msg-1",
        name: "Dumbbell Incline Press",
        muscle_groups: ["chest"],
        sets: [{ reps: 50 }],
        source: "chat",
        parse_confidence: 0.85,
        created_at: "2025-10-10T08:15:01Z",
        updated_at: "2025-10-10T08:15:01Z",
      },
      {
        id: "entry-2",
        workout_log_id: "log-1",
        session_message_id: "msg-2",
        name: "Ab Crunch",
        muscle_groups: ["abs"],
        sets: [{ reps: 50 }],
        source: "chat",
        parse_confidence: 0.85,
        created_at: "2025-10-10T08:45:01Z",
        updated_at: "2025-10-10T08:45:01Z",
      },
      {
        id: "entry-3",
        workout_log_id: "log-1",
        session_message_id: "msg-3",
        name: "Run",
        muscle_groups: ["cardio"],
        sets: [{ distance: 4, distanceUnit: "miles" }],
        source: "chat",
        parse_confidence: 0.85,
        created_at: "2025-10-10T09:00:01Z",
        updated_at: "2025-10-10T09:00:01Z",
      },
    ],
  },
  {
    id: "log-2",
    user_id: "user-1",
    date: "2025-10-09",
    title: "Shoulder Day",
    status: "completed",
    created_at: "2025-10-09T08:00:00Z",
    updated_at: "2025-10-09T10:00:00Z",
    session_messages: [],
    exercise_entries: [
      {
        id: "entry-4",
        workout_log_id: "log-2",
        session_message_id: null,
        name: "Overhead Press",
        muscle_groups: ["shoulder"],
        sets: [{ reps: 8, weight: 95, unit: "lb" }],
        source: "chat",
        parse_confidence: 0.9,
        created_at: "2025-10-09T08:30:00Z",
        updated_at: "2025-10-09T08:30:00Z",
      },
    ],
  },
  {
    id: "log-3",
    user_id: "user-1",
    date: "2025-10-08",
    title: "Arms Day",
    status: "completed",
    created_at: "2025-10-08T08:00:00Z",
    updated_at: "2025-10-08T10:00:00Z",
    session_messages: [],
    exercise_entries: [
      {
        id: "entry-5",
        workout_log_id: "log-3",
        session_message_id: null,
        name: "Barbell Curl",
        muscle_groups: ["arms"],
        sets: [{ reps: 10, weight: 65, unit: "lb" }],
        source: "chat",
        parse_confidence: 0.9,
        created_at: "2025-10-08T08:30:00Z",
        updated_at: "2025-10-08T08:30:00Z",
      },
    ],
  },
];

/** Hardcoded past logs for local UI testing — remove before shipping */
export const devPastLogs: WorkoutLogWithDetails[] = [
  {
    id: "dev-log-1",
    user_id: "dev",
    date: "2026-05-24",
    title: null,
    status: "completed",
    created_at: "2026-05-24T08:00:00Z",
    updated_at: "2026-05-24T08:00:00Z",
    session_messages: [],
    exercise_entries: [
      {
        id: "dev-entry-1",
        workout_log_id: "dev-log-1",
        session_message_id: null,
        name: "squat",
        muscle_groups: ["legs"],
        sets: [
          { reps: 5, weight: 225, unit: "lb" },
          { reps: 5, weight: 225, unit: "lb" },
        ],
        source: "chat",
        parse_confidence: 0.9,
        created_at: "2026-05-24T08:00:00Z",
        updated_at: "2026-05-24T08:00:00Z",
      },
      {
        id: "dev-entry-2",
        workout_log_id: "dev-log-1",
        session_message_id: null,
        name: "deadlift",
        muscle_groups: ["back"],
        sets: [{ reps: 3, weight: 315, unit: "lb" }],
        source: "chat",
        parse_confidence: 0.9,
        created_at: "2026-05-24T08:30:00Z",
        updated_at: "2026-05-24T08:30:00Z",
      },
    ],
  },
  {
    id: "dev-log-2",
    user_id: "dev",
    date: "2026-05-23",
    title: null,
    status: "completed",
    created_at: "2026-05-23T07:00:00Z",
    updated_at: "2026-05-23T07:00:00Z",
    session_messages: [],
    exercise_entries: [
      {
        id: "dev-entry-3",
        workout_log_id: "dev-log-2",
        session_message_id: null,
        name: "walk",
        muscle_groups: ["cardio"],
        sets: [{ distance: 3, distanceUnit: "miles" }],
        source: "chat",
        parse_confidence: 0.9,
        created_at: "2026-05-23T07:00:00Z",
        updated_at: "2026-05-23T07:00:00Z",
      },
      {
        id: "dev-entry-4",
        workout_log_id: "dev-log-2",
        session_message_id: null,
        name: "did pullup",
        muscle_groups: ["back"],
        sets: [{ reps: 15 }],
        source: "chat",
        parse_confidence: 0.9,
        created_at: "2026-05-23T07:30:00Z",
        updated_at: "2026-05-23T07:30:00Z",
      },
    ],
  },
];

export function withDevPastLogs(
  logs: WorkoutLogWithDetails[]
): WorkoutLogWithDetails[] {
  const existingDates = new Set(logs.map((log) => log.date));
  return [...logs, ...devPastLogs.filter((log) => !existingDates.has(log.date))].sort(
    (a, b) => b.date.localeCompare(a.date)
  );
}

export const mockWorkoutLog = mockWorkoutLogs[0];
