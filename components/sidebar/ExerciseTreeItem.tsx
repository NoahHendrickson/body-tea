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
          "flex h-auto w-full items-center gap-2 rounded-md px-2 py-1 text-left text-xs font-normal text-muted-foreground hover:bg-muted/50",
          selected && "bg-muted text-foreground"
        )}
        onClick={onSelect}
      >
        <Circle className="size-2 shrink-0 fill-current" />
        <span className="truncate">{label}</span>
      </TooltipTrigger>
      <TooltipContent side="right">{label}</TooltipContent>
    </Tooltip>
  );
}
