import { Fragment } from "react";
import { Badge } from "@/components/ui/badge";
import { formatPastDayClause } from "@/lib/format";
import type { ExerciseEntry } from "@/lib/types";

interface PastDaySummaryProps {
  entries: ExerciseEntry[];
}

export function PastDaySummary({ entries }: PastDaySummaryProps) {
  const clauses = entries
    .map((entry) => formatPastDayClause(entry))
    .filter((clause) => clause != null);

  if (clauses.length === 0) {
    return <p className="text-sm text-muted-foreground">No entries recorded.</p>;
  }

  return (
    <p className="text-sm leading-relaxed text-foreground">
      You{" "}
      {clauses.map((clause, index) => (
        <Fragment key={index}>
          {index > 0 && (index === clauses.length - 1 ? " and " : ", ")}
          {clause.verb}{" "}
          <Badge variant="secondary" className="mx-0.5 align-middle">
            {clause.badge}
          </Badge>
        </Fragment>
      ))}
    </p>
  );
}
