import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { CalendarBlank } from "@/lib/icons";
import { formatDisplayDate } from "@/lib/date";
import {
  getOrphanEntries,
  groupEntriesByMessage,
} from "@/lib/session-view";
import type { WorkoutLogWithDetails } from "@/lib/types";
import { MessageBubble } from "@/components/session/MessageBubble";
import { EditableEntry } from "@/components/session/EditableEntry";
import { PastDaySummary } from "@/components/timeline/PastDaySummary";
import { cn } from "@/lib/utils";

interface LogSectionProps {
  log: WorkoutLogWithDetails;
  highlightEntryId?: string | null;
  variant?: "default" | "timeline";
}

export function LogSection({
  log,
  highlightEntryId,
  variant = "default",
}: LogSectionProps) {
  const entriesByMessage = groupEntriesByMessage(log.exercise_entries);
  const orphanEntries = getOrphanEntries(log.exercise_entries);
  const isTimeline = variant === "timeline";

  return (
    <section className={cn("space-y-4", isTimeline && "space-y-0")}>
      {!isTimeline && (
        <div className="flex items-baseline justify-between gap-4">
          <h2 className="text-2xl font-semibold tracking-tight">
            {log.title ?? "Workout"}
          </h2>
          <span className="text-sm text-muted-foreground">
            {formatDisplayDate(log.date)}
          </span>
        </div>
      )}

      <Card
        className={cn(
          "border-border/60 bg-card/50",
          isTimeline &&
            "rounded-[32px] border-white/8 bg-surface-raised shadow-none"
        )}
      >
        {isTimeline && (
          <div className="flex items-center gap-2 px-8 pt-6 text-muted-foreground">
            <CalendarBlank className="size-5" aria-hidden />
            <span className="text-xs">{formatDisplayDate(log.date)}</span>
          </div>
        )}
        <CardContent
          className={cn("space-y-4 p-6", isTimeline && "px-8 pb-8 pt-4")}
        >
          {isTimeline ? (
            <PastDaySummary entries={log.exercise_entries} />
          ) : (
            <>
              {log.title && (
                <p className="pb-2 text-sm font-medium text-foreground">
                  {log.title}
                </p>
              )}

              {log.session_messages.length === 0 && orphanEntries.length === 0 && (
                <p className="text-sm text-muted-foreground">No entries recorded.</p>
              )}

              {log.session_messages.map((msg, index) => (
                <div key={msg.id}>
                  {index > 0 && <Separator className="my-4" />}
                  <div className="space-y-2">
                    {msg.role === "user" ? (
                      <MessageBubble role="user" text={msg.raw_text} />
                    ) : (
                      <MessageBubble role="system" text={msg.raw_text} />
                    )}
                    {entriesByMessage.get(msg.id)?.map((entry) => (
                      <div
                        key={entry.id}
                        id={`entry-${entry.id}`}
                        className={
                          highlightEntryId === entry.id
                            ? "rounded-md ring-1 ring-muted"
                            : undefined
                        }
                      >
                        <EditableEntry
                          entry={entry}
                          confidence={entry.parse_confidence ?? undefined}
                        />
                      </div>
                    ))}
                  </div>
                </div>
              ))}

              {orphanEntries.map((entry) => (
                <div
                  key={entry.id}
                  id={`entry-${entry.id}`}
                  className={
                    highlightEntryId === entry.id
                      ? "rounded-md ring-1 ring-muted"
                      : undefined
                  }
                >
                  <EditableEntry
                    entry={entry}
                    confidence={entry.parse_confidence ?? undefined}
                  />
                </div>
              ))}
            </>
          )}
        </CardContent>
      </Card>
    </section>
  );
}
