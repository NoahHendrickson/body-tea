"use client";

import { useCallback, useEffect, useMemo, useState, useTransition } from "react";
import { usePathname, useRouter } from "next/navigation";
import { createSession } from "@/app/actions/session";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { formatDisplayDate } from "@/lib/date";
import { Plus } from "@/lib/icons";
import { formatSessionLabel, groupLogsByDate } from "@/lib/session-label";
import type { WorkoutLogWithDetails } from "@/lib/types";
import { LogTreeItem } from "./LogTreeItem";
import { useActiveLogRealtime } from "./useActiveLogRealtime";

interface SidebarProps {
  logs: WorkoutLogWithDetails[];
  activeLogId?: string | null;
  todayDate?: string;
}

export function Sidebar({ logs: initialLogs, activeLogId, todayDate }: SidebarProps) {
  const [logs, setLogs] = useState(initialLogs);
  const [expandedIds, setExpandedIds] = useState<Set<string>>(() => new Set());
  const [selectedEntryId, setSelectedEntryId] = useState<string | null>(null);
  const [isCreating, startCreateTransition] = useTransition();
  const router = useRouter();
  const pathname = usePathname();

  const selectedLogId = pathname === "/today" ? activeLogId : null;

  const groupedLogs = useMemo(() => groupLogsByDate(logs), [logs]);

  useEffect(() => {
    setLogs(initialLogs);
  }, [initialLogs]);

  useEffect(() => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (activeLogId) next.add(activeLogId);
      if (selectedLogId) next.add(selectedLogId);
      else if (initialLogs[0]) next.add(initialLogs[0].id);
      return next;
    });
  }, [activeLogId, selectedLogId, initialLogs]);

  const activeLog = logs.find((l) => l.status === "active");
  useActiveLogRealtime(activeLog?.id, setLogs);

  const handleSelectEntry = useCallback(
    (entryId: string, logDate: string) => {
      setSelectedEntryId(entryId);

      if (todayDate && logDate !== todayDate) {
        router.push(`/today#log-${logDate}`);
      } else if (pathname !== "/today") {
        router.push("/today");
      }

      requestAnimationFrame(() => {
        const el = document.getElementById(`entry-${entryId}`);
        el?.scrollIntoView({ behavior: "smooth", block: "center" });
      });
    },
    [pathname, router, todayDate]
  );

  const toggleExpanded = (logId: string, open: boolean) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (open) next.add(logId);
      else next.delete(logId);
      return next;
    });
  };

  const handleNewSession = () => {
    startCreateTransition(async () => {
      const log = await createSession();
      setExpandedIds((prev) => new Set(prev).add(log.id));
      router.push("/today");
      router.refresh();
    });
  };

  return (
    <aside className="flex h-full w-60 shrink-0 flex-col border-r border-border bg-background">
      <div className="flex items-center justify-between gap-2 px-4 py-5">
        <button
          type="button"
          onClick={() => router.push("/today")}
          className="text-sm font-medium tracking-tight text-foreground hover:opacity-80"
        >
          Body Tea
        </button>
        <Button
          type="button"
          variant="outline"
          size="icon-xs"
          onClick={handleNewSession}
          disabled={isCreating}
          aria-label="Start or continue today's session"
          title="Start or continue today's session"
        >
          <Plus />
        </Button>
      </div>

      <Separator />

      <ScrollArea className="flex-1 px-2 py-3">
        <div className="space-y-3">
          {groupedLogs.map(({ date, log }) => (
            <div key={date} className="space-y-1">
              <p className="px-2 text-[10px] font-medium uppercase tracking-wide text-muted-foreground">
                {formatDisplayDate(date)}
              </p>
              <LogTreeItem
                log={log}
                label={formatSessionLabel(log)}
                todayDate={todayDate}
                expanded={expandedIds.has(log.id)}
                onExpandedChange={(open) => toggleExpanded(log.id, open)}
                selectedEntryId={selectedEntryId}
                onSelectEntry={handleSelectEntry}
                selected={selectedLogId === log.id}
              />
            </div>
          ))}
          {logs.length === 0 && (
            <p className="px-2 py-4 text-xs text-muted-foreground">
              No workouts yet. Tap + to start.
            </p>
          )}
        </div>
      </ScrollArea>
    </aside>
  );
}
