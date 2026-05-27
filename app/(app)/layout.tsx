import { getLogs } from "@/app/actions/session";
import { Sidebar } from "@/components/sidebar/Sidebar";
import { SidebarBoundary } from "@/components/sidebar/SidebarBoundary";
import { withDevPastLogs } from "@/lib/mocks/workout-data";
import { getOptionalUser, getTodayDate } from "@/lib/supabase/auth-context";
import type { WorkoutLogWithDetails } from "@/lib/types";

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  let logs: WorkoutLogWithDetails[] = [];
  let todayDate = "";
  let userEmail: string | null = null;

  try {
    [logs, todayDate, userEmail] = await Promise.all([
      getLogs().then(withDevPastLogs),
      getTodayDate(),
      getOptionalUser().then((user) => user?.email ?? null),
    ]);
  } catch (error) {
    console.error("Failed to load workout logs for sidebar:", error);
  }

  const activeLog = logs.find((l) => l.status === "active");

  return (
    <div className="flex h-screen overflow-hidden">
      <SidebarBoundary>
        <Sidebar
          logs={logs}
          activeLogId={activeLog?.id ?? null}
          todayDate={todayDate}
          userEmail={userEmail}
        />
      </SidebarBoundary>
      <main className="min-w-0 flex-1 overflow-hidden">{children}</main>
    </div>
  );
}
