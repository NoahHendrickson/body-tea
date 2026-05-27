import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { mockWorkoutLogs } from "@/lib/mocks/workout-data";
import { Sidebar } from "./Sidebar";

const meta: Meta<typeof Sidebar> = {
  title: "Sidebar/Sidebar",
  component: Sidebar,
  parameters: { layout: "fullscreen" },
};

export default meta;
type Story = StoryObj<typeof Sidebar>;

export const ThreeDayList: Story = {
  args: {
    logs: mockWorkoutLogs,
    activeLogId: mockWorkoutLogs[0].id,
    userEmail: "you@example.com",
  },
  render: (args) => (
    <div className="h-[500px]">
      <Sidebar {...args} />
    </div>
  ),
};
