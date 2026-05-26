import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { ParsedConfirmation } from "./ParsedConfirmation";

const meta: Meta<typeof ParsedConfirmation> = {
  title: "Session/ParsedConfirmation",
  component: ParsedConfirmation,
};

export default meta;
type Story = StoryObj<typeof ParsedConfirmation>;

export const Strength: Story = {
  args: {
    exercise: "Dumbbell Incline Press",
    sets: [{ reps: 12, weight: 70, unit: "lb" }],
    setCount: 3,
    confidence: 0.9,
  },
};

export const Cardio: Story = {
  args: {
    exercise: "Run",
    sets: [{ distance: 4, distanceUnit: "miles" }],
    confidence: 0.85,
  },
};

export const LowConfidence: Story = {
  args: {
    exercise: "Unknown Exercise",
    sets: [{ reps: 10 }],
    confidence: 0.4,
  },
};
