"use client";

import { Circle } from "@/lib/icons";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

interface ExerciseTreeItemProps {
  id: string;
  label: string;
  selected?: boolean;
  onSelect?: () => void;
}

export function ExerciseTreeItem({
  label,
  selected,
  onSelect,
}: ExerciseTreeItemProps) {
  return (
    <Tooltip>
      <TooltipTrigger
        className={cn(
          "flex h-auto w-full min-w-0 items-center rounded-md text-left text-xs font-normal text-muted-foreground hover:bg-muted/50",
          selected && "bg-muted text-foreground"
        )}
        onClick={onSelect}
      >
        <span className="inline-flex size-8 shrink-0 items-center justify-center">
          <Circle weight="fill" className="size-2 fill-current" />
        </span>
        <span className="flex min-w-0 flex-1 items-center py-1.5 pr-2">
          <span className="truncate">{label}</span>
        </span>
      </TooltipTrigger>
      <TooltipContent side="right">{label}</TooltipContent>
    </Tooltip>
  );
}
