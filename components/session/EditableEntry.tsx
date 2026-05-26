"use client";

import { useCallback, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { editEntry } from "@/app/actions/session";
import type { ExerciseEntry, Set } from "@/lib/types";
import { EditEntryDialog } from "./EditEntryDialog";
import { ParsedConfirmation } from "./ParsedConfirmation";

interface EditableEntryProps {
  entry: ExerciseEntry;
  confidence?: number;
  onUpdated?: (entry: ExerciseEntry) => void;
  className?: string;
}

export function EditableEntry({
  entry,
  confidence,
  onUpdated,
  className,
}: EditableEntryProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [, startTransition] = useTransition();

  const handleSave = useCallback(
    async (data: { name: string; sets: Set[] }) => {
      startTransition(async () => {
        const updated = await editEntry(entry.id, data);
        onUpdated?.(updated);
        router.refresh();
      });
    },
    [entry.id, onUpdated, router]
  );

  return (
    <>
      <ParsedConfirmation
        exercise={entry.name}
        sets={entry.sets}
        setCount={entry.sets.length}
        confidence={confidence}
        onEdit={() => setOpen(true)}
        className={className}
      />
      <EditEntryDialog
        entry={entry}
        open={open}
        onOpenChange={setOpen}
        onSave={handleSave}
      />
    </>
  );
}
