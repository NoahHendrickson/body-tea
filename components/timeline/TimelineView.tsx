import { ScrollArea } from "@/components/ui/scroll-area";
import type { WorkoutLogWithDetails } from "@/lib/types";
import { LogSection } from "./LogSection";

interface TimelineViewProps {
  logs: WorkoutLogWithDetails[];
  highlightEntryId?: string | null;
}

export function TimelineView({ logs, highlightEntryId }: TimelineViewProps) {
  return (
    <ScrollArea className="h-full">
      <div className="mx-auto max-w-3xl space-y-10 px-6 py-8">
        {logs.map((log) => (
          <LogSection
            key={log.id}
            log={log}
            highlightEntryId={highlightEntryId}
          />
        ))}
        {logs.length === 0 && (
          <p className="text-center text-muted-foreground">
            No completed workouts to show.
          </p>
        )}
      </div>
    </ScrollArea>
  );
}
