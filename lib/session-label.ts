import type { WorkoutLog } from "@/lib/types";

export function formatSessionLabel(log: WorkoutLog): string {
  const title = log.title?.trim();
  return title && title !== "Workout" ? title : "Workout";
}

export function groupLogsByDate<T extends WorkoutLog>(
  logs: T[]
): Array<{ date: string; log: T }> {
  const byDate = new Map<string, T>();

  for (const log of logs) {
    const existing = byDate.get(log.date);
    if (
      !existing ||
      new Date(log.created_at).getTime() > new Date(existing.created_at).getTime()
    ) {
      byDate.set(log.date, log);
    }
  }

  return [...byDate.entries()]
    .sort(([a], [b]) => b.localeCompare(a))
    .map(([date, log]) => ({ date, log }));
}
