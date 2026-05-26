"use client";

import { Barbell, CaretDown, CaretRight, Circle } from "@/lib/icons";
import { usePathname, useRouter } from "next/navigation";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { Badge } from "@/components/ui/badge";
import type { ExerciseEntry, WorkoutLogWithDetails } from "@/lib/types";
import { formatEntrySummary } from "@/lib/format";
import { cn } from "@/lib/utils";
import { ExerciseTreeItem } from "./ExerciseTreeItem";

interface LogTreeItemProps {
  log: WorkoutLogWithDetails;
  label: string;
  todayDate?: string;
  expanded?: boolean;
  onExpandedChange?: (open: boolean) => void;
  selectedEntryId?: string | null;
  onSelectEntry?: (entryId: string, logDate: string) => void;
  selected?: boolean;
}

export function LogTreeItem({
  log,
  label,
  todayDate,
  expanded = false,
  onExpandedChange,
  selectedEntryId,
  onSelectEntry,
  selected = false,
}: LogTreeItemProps) {
  const router = useRouter();
  const pathname = usePathname();
  const isActive = log.status === "active";
  const isToday = todayDate ? log.date === todayDate : isActive;
  const isSelected = selected || (isToday && pathname === "/today");
  const href = isToday ? "/today" : `/today#log-${log.date}`;

  const navigateToLog = () => {
    router.push(href);
    if (!isToday) {
      requestAnimationFrame(() => {
        document
          .getElementById(`log-${log.date}`)
          ?.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    }
  };

  return (
    <Collapsible open={expanded} onOpenChange={onExpandedChange}>
      <div className="flex items-center gap-1">
        <CollapsibleTrigger
          className={cn(
            "group/row flex min-w-0 flex-1 items-center rounded-md text-left transition-colors hover:bg-muted/50",
            (expanded || isSelected) && "bg-muted/50"
          )}
          aria-label={expanded ? "Collapse session" : "Expand session"}
          onClick={navigateToLog}
        >
          <span className="inline-flex size-8 shrink-0 items-center justify-center text-muted-foreground">
            <Barbell className="size-4 group-hover/row:hidden" aria-hidden />
            {expanded ? (
              <CaretDown className="hidden size-3.5 group-hover/row:block" />
            ) : (
              <CaretRight className="hidden size-3.5 group-hover/row:block" />
            )}
          </span>

          <span
            className={cn(
              "flex min-w-0 flex-1 items-center py-1.5 pr-2 text-sm",
              (expanded || isSelected) && "font-medium"
            )}
          >
            <span className="truncate">{label}</span>
          </span>
        </CollapsibleTrigger>

        {isActive && (
          <Badge variant="secondary" className="mr-1 shrink-0 text-[10px]">
            Live
          </Badge>
        )}
      </div>

      <CollapsibleContent className="ml-5 space-y-0.5 border-l border-border pl-2">
        {log.exercise_entries.map((entry: ExerciseEntry) => (
          <ExerciseTreeItem
            key={entry.id}
            id={entry.id}
            label={formatEntrySummary(entry.name, entry.sets)}
            selected={selectedEntryId === entry.id}
            onSelect={() => onSelectEntry?.(entry.id, log.date)}
          />
        ))}
        {log.exercise_entries.length === 0 && (
          <div className="flex items-center gap-2 px-2 py-1 text-xs text-muted-foreground">
            <Circle className="size-2 fill-current" />
            No exercises yet
          </div>
        )}
      </CollapsibleContent>
    </Collapsible>
  );
}
