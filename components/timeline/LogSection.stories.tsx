import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { mockWorkoutLog } from "@/lib/mocks/workout-data";
import { LogSection } from "./LogSection";

const meta: Meta<typeof LogSection> = {
  title: "Timeline/LogSection",
  component: LogSection,
};

export default meta;
type Story = StoryObj<typeof LogSection>;

export const WithMessagesAndEntries: Story = {
  args: {
    log: mockWorkoutLog,
  },
};

export const HighlightedEntry: Story = {
  args: {
    log: mockWorkoutLog,
    highlightEntryId: "entry-2",
  },
};

export const TimelineVariant: Story = {
  args: {
    log: {
      ...mockWorkoutLog,
      date: "2026-05-25",
      title: null,
      session_messages: [],
      exercise_entries: [
        {
          id: "entry-run",
          workout_log_id: mockWorkoutLog.id,
          session_message_id: null,
          name: "ran",
          muscle_groups: ["cardio"],
          sets: [{ distance: 5, distanceUnit: "miles" }],
          source: "chat",
          parse_confidence: 0.9,
          created_at: "2026-05-25T08:00:00Z",
          updated_at: "2026-05-25T08:00:00Z",
        },
        {
          id: "entry-pushup",
          workout_log_id: mockWorkoutLog.id,
          session_message_id: null,
          name: "did pushup",
          muscle_groups: ["chest"],
          sets: [{ reps: 20 }],
          source: "chat",
          parse_confidence: 0.9,
          created_at: "2026-05-25T08:30:00Z",
          updated_at: "2026-05-25T08:30:00Z",
        },
      ],
    },
    variant: "timeline",
  },
};
