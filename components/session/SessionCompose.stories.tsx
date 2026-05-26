import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { SessionCompose } from "./SessionCompose";

const meta: Meta<typeof SessionCompose> = {
  title: "Session/SessionCompose",
  component: SessionCompose,
  parameters: { layout: "fullscreen" },
};

export default meta;
type Story = StoryObj<typeof SessionCompose>;

export const Empty: Story = {
  render: () => (
    <div className="h-[600px] bg-background">
      <SessionCompose onSubmit={() => undefined} />
    </div>
  ),
};

export const Footer: Story = {
  render: () => (
    <div className="flex h-[600px] flex-col justify-end bg-background">
      <SessionCompose layout="footer" onSubmit={() => undefined} />
    </div>
  ),
};
