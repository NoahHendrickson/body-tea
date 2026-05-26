import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { MessageBubble } from "./MessageBubble";

const meta: Meta<typeof MessageBubble> = {
  title: "Session/MessageBubble",
  component: MessageBubble,
};

export default meta;
type Story = StoryObj<typeof MessageBubble>;

export const UserMessage: Story = {
  args: {
    role: "user",
    text: "3x12 incline dumbbell press 70lb",
  },
};

export const LongUserMessage: Story = {
  args: {
    role: "user",
    text: "3 sets of 12 at 70 lb dumbbell incline press with a slow eccentric on the last set",
  },
};

export const SystemMessage: Story = {
  args: {
    role: "system",
    text: "Session started",
  },
};
