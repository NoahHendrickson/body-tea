import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useState } from "react";
import { ExerciseTreeItem } from "./ExerciseTreeItem";

const meta: Meta<typeof ExerciseTreeItem> = {
  title: "Sidebar/ExerciseTreeItem",
  component: ExerciseTreeItem,
};

export default meta;
type Story = StoryObj<typeof ExerciseTreeItem>;

export const Default: Story = {
  args: {
    id: "entry-1",
    label: "Dumbbell Incline Press · 3×12 @ 70 lb",
  },
};

export const Selected: Story = {
  args: {
    id: "entry-1",
    label: "50 ab crunches",
    selected: true,
  },
};

export const Interactive: Story = {
  render: () => {
    const [selected, setSelected] = useState<string | null>("entry-1");
    return (
      <div className="w-56 space-y-1">
        <ExerciseTreeItem
          id="entry-1"
          label="Dumbbell Incline Press · 3×12 @ 70 lb"
          selected={selected === "entry-1"}
          onSelect={() => setSelected("entry-1")}
        />
        <ExerciseTreeItem
          id="entry-2"
          label="Ab Crunch · 50 reps"
          selected={selected === "entry-2"}
          onSelect={() => setSelected("entry-2")}
        />
      </div>
    );
  },
};
