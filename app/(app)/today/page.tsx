import { MainScreen } from "@/components/main/MainScreen";
import { getLogs, getTodayLog } from "@/app/actions/session";
import { getTodayDate } from "@/lib/supabase/auth-context";
import { withDevPastLogs } from "@/lib/mocks/workout-data";
import { groupLogsByDate } from "@/lib/session-label";

export default async function TodayPage() {
  const todayDate = await getTodayDate();

  let todayLog = null;
  let pastLogs: Awaited<ReturnType<typeof getLogs>> = [];

  try {
    [todayLog, pastLogs] = await Promise.all([
      getTodayLog(),
      getLogs().then((logs) =>
        groupLogsByDate(withDevPastLogs(logs))
          .filter(({ date }) => date !== todayDate)
          .map(({ log }) => log)
      ),
    ]);
  } catch (error) {
    console.error("Failed to load today page data:", error);
  }

  return (
    <MainScreen
      todayDate={todayDate}
      todayLog={todayLog}
      pastLogs={pastLogs}
    />
  );
}
