"use client";

import { useEffect } from "react";
import { ScrollArea } from "@/components/ui/scroll-area";
import type { WorkoutLogWithDetails } from "@/lib/types";
import { LogSection } from "@/components/timeline/LogSection";
import { TodayPanel } from "./TodayPanel";

interface MainScreenProps {
  todayDate: string;
  todayLog: WorkoutLogWithDetails | null;
  pastLogs: WorkoutLogWithDetails[];
  highlightEntryId?: string | null;
}

export function MainScreen({
  todayDate,
  todayLog,
  pastLogs,
  highlightEntryId,
}: MainScreenProps) {
  useEffect(() => {
    const scrollToHash = () => {
      const hash = window.location.hash.slice(1);
      if (!hash) return;

      document.getElementById(hash)?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    };

    scrollToHash();
    window.addEventListener("hashchange", scrollToHash);
    return () => window.removeEventListener("hashchange", scrollToHash);
  }, []);

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex min-h-0 flex-1 flex-col border-b border-border">
        <TodayPanel todayDate={todayDate} log={todayLog} />
      </div>

      <div className="flex min-h-0 flex-1 flex-col bg-background">
        <ScrollArea className="h-full">
          <div className="mx-auto w-full max-w-3xl px-6 py-8">
            {pastLogs.length === 0 ? (
              <p className="text-center text-sm text-muted-foreground">
                Past workouts will appear here.
              </p>
            ) : (
              <div className="relative">
                <div
                  className="pointer-events-none absolute inset-y-0 left-1 w-px bg-border"
                  aria-hidden
                />
                <div className="space-y-8">
                  {pastLogs.map((log) => (
                    <div
                      key={log.id}
                      id={`log-${log.date}`}
                      className="flex gap-4"
                    >
                      <div className="flex w-2 shrink-0 items-center justify-center self-stretch">
                        <span className="relative z-10 size-2 shrink-0 rounded-full bg-muted-foreground/50" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <LogSection
                          log={log}
                          variant="timeline"
                          highlightEntryId={highlightEntryId}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </ScrollArea>
      </div>
    </div>
  );
}
