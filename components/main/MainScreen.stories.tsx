import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { mockWorkoutLog, mockWorkoutLogs } from "@/lib/mocks/workout-data";
import { MainScreen } from "./MainScreen";

const meta: Meta<typeof MainScreen> = {
  title: "Main/MainScreen",
  component: MainScreen,
  parameters: { layout: "fullscreen" },
};

export default meta;
type Story = StoryObj<typeof MainScreen>;

export const Default: Story = {
  args: {
    todayDate: "2025-10-10",
    todayLog: mockWorkoutLog,
    pastLogs: mockWorkoutLogs.filter((log) => log.date !== "2025-10-10"),
  },
  render: (args) => (
    <div className="h-screen bg-background">
      <MainScreen {...args} />
    </div>
  ),
};

export const EmptyToday: Story = {
  args: {
    todayDate: "2025-10-10",
    todayLog: null,
    pastLogs: mockWorkoutLogs.filter((log) => log.date !== "2025-10-10"),
  },
  render: (args) => (
    <div className="h-screen bg-background">
      <MainScreen {...args} />
    </div>
  ),
};
