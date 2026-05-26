"use client";

import { useEffect, type Dispatch, type SetStateAction } from "react";
import { toExerciseEntry } from "@/lib/data/mappers";
import { createClient } from "@/lib/supabase/client";
import type { ExerciseEntryRow } from "@/lib/supabase/types";
import type { WorkoutLogWithDetails } from "@/lib/types";

export function useActiveLogRealtime(
  activeLogId: string | undefined,
  setLogs: Dispatch<SetStateAction<WorkoutLogWithDetails[]>>
) {
  useEffect(() => {
    if (!activeLogId) return;

    const supabase = createClient();
    const channel = supabase
      .channel(`log:${activeLogId}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "exercise_entries",
          filter: `workout_log_id=eq.${activeLogId}`,
        },
        (payload) => {
          const entry = toExerciseEntry(payload.new as ExerciseEntryRow);
          setLogs((prev) =>
            prev.map((log) =>
              log.id === activeLogId
                ? {
                    ...log,
                    exercise_entries: [...log.exercise_entries, entry],
                  }
                : log
            )
          );
        }
      )
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "exercise_entries",
          filter: `workout_log_id=eq.${activeLogId}`,
        },
        (payload) => {
          const entry = toExerciseEntry(payload.new as ExerciseEntryRow);
          setLogs((prev) =>
            prev.map((log) =>
              log.id === activeLogId
                ? {
                    ...log,
                    exercise_entries: log.exercise_entries.map((existing) =>
                      existing.id === entry.id ? entry : existing
                    ),
                  }
                : log
            )
          );
        }
      )
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "workout_logs",
          filter: `id=eq.${activeLogId}`,
        },
        (payload) => {
          const updated = payload.new as {
            id: string;
            title: string | null;
            status: "active" | "completed";
          };
          setLogs((prev) =>
            prev.map((log) =>
              log.id === updated.id
                ? { ...log, title: updated.title, status: updated.status }
                : log
            )
          );
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [activeLogId, setLogs]);
}
