import { Card, CardContent } from "@/components/ui/card";
import { formatExerciseSummary } from "@/lib/format";
import { PARSE_CONFIDENCE_THRESHOLD } from "@/lib/parser";
import type { ParsedExercise } from "@/lib/types";
import { cn } from "@/lib/utils";

interface ParsedConfirmationProps {
  exercise: string;
  sets: ParsedExercise["sets"];
  setCount?: number;
  confidence?: number;
  onEdit?: () => void;
  className?: string;
}

export function ParsedConfirmation({
  exercise,
  sets,
  setCount,
  confidence,
  onEdit,
  className,
}: ParsedConfirmationProps) {
  const summary = formatExerciseSummary({ name: exercise, sets }, setCount);
  const lowConfidence = confidence != null && confidence < PARSE_CONFIDENCE_THRESHOLD;

  return (
    <Card
      className={cn(
        "ml-auto max-w-[85%] cursor-default border-border/60 bg-card/80 py-0",
        lowConfidence && "border-dashed",
        onEdit && "cursor-pointer hover:bg-muted/30",
        className
      )}
      onClick={onEdit}
    >
      <CardContent className="px-3 py-2 text-sm text-muted-foreground">
        {summary}
        {lowConfidence && (
          <span className="mt-1 block text-xs text-muted-foreground/80">
            Did you mean this?
          </span>
        )}
      </CardContent>
    </Card>
  );
}
