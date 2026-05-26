import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useState } from "react";
import { mockWorkoutLogs } from "@/lib/mocks/workout-data";
import { LogTreeItem } from "./LogTreeItem";

const meta: Meta<typeof LogTreeItem> = {
  title: "Sidebar/LogTreeItem",
  component: LogTreeItem,
};

export default meta;
type Story = StoryObj<typeof LogTreeItem>;

export const Collapsed: Story = {
  render: () => {
    const [open, setOpen] = useState(false);
    return (
      <LogTreeItem
        log={mockWorkoutLogs[0]}
        label="Chest and Cardio Day"
        expanded={open}
        onExpandedChange={setOpen}
      />
    );
  },
};

export const Expanded: Story = {
  render: () => {
    const [open, setOpen] = useState(true);
    return (
      <LogTreeItem
        log={mockWorkoutLogs[0]}
        label="Chest and Cardio Day"
        expanded={open}
        onExpandedChange={setOpen}
      />
    );
  },
};

export const ActiveLive: Story = {
  render: () => {
    const [open, setOpen] = useState(true);
    return (
      <LogTreeItem
        log={{ ...mockWorkoutLogs[0], status: "active" }}
        label="Chest and Cardio Day"
        expanded={open}
        onExpandedChange={setOpen}
      />
    );
  },
};
