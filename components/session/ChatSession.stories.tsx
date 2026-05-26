import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { mockWorkoutLog } from "@/lib/mocks/workout-data";
import { ChatSession } from "./ChatSession";

const meta: Meta<typeof ChatSession> = {
  title: "Session/ChatSession",
  component: ChatSession,
  parameters: { layout: "fullscreen" },
};

export default meta;
type Story = StoryObj<typeof ChatSession>;

export const ActiveSession: Story = {
  args: {
    log: mockWorkoutLog,
  },
  render: (args) => (
    <div className="h-[600px] border border-border">
      <ChatSession {...args} />
    </div>
  ),
};

export const EmptySession: Story = {
  args: {
    log: {
      ...mockWorkoutLog,
      title: "Workout",
      session_messages: [],
      exercise_entries: [],
    },
  },
  render: (args) => (
    <div className="h-[600px] border border-border bg-background">
      <ChatSession {...args} />
    </div>
  ),
};
