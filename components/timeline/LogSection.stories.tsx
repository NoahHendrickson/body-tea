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
    log: mockWorkoutLog,
    variant: "timeline",
  },
};
