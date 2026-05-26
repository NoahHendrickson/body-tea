"use client";

import { useCallback, useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  createSession,
  finishSession,
  sendMessage,
} from "@/app/actions/session";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { CalendarBlank } from "@/lib/icons";
import { PARSE_CONFIDENCE_THRESHOLD } from "@/lib/parser";
import {
  buildChatMessagesFromLog,
  type ChatMessageView,
} from "@/lib/session-view";
import { formatDisplayDate } from "@/lib/date";
import type { ExerciseEntry, WorkoutLogWithDetails } from "@/lib/types";
import { EditableEntry } from "@/components/session/EditableEntry";
import { MessageBubble } from "@/components/session/MessageBubble";
import { ParsedConfirmation } from "@/components/session/ParsedConfirmation";
import { SessionCompose } from "@/components/session/SessionCompose";

interface TodayPanelProps {
  todayDate: string;
  log: WorkoutLogWithDetails | null;
}

function buildParsePreviewEntries(
  parsed: { exercises: { name: string; sets: ExerciseEntry["sets"] }[] },
  confidence: number
): ExerciseEntry[] {
  return parsed.exercises.map((exercise, index) => ({
    id: `preview-${index}`,
    workout_log_id: "",
    session_message_id: null,
    name: exercise.name,
    muscle_groups: null,
    sets: exercise.sets,
    source: "chat" as const,
    parse_confidence: confidence,
    created_at: "",
    updated_at: "",
  }));
}

export function TodayPanel({ todayDate, log: initialLog }: TodayPanelProps) {
  const router = useRouter();
  const [log, setLog] = useState(initialLog);
  const [messages, setMessages] = useState<ChatMessageView[]>(() =>
    initialLog ? buildChatMessagesFromLog(initialLog) : []
  );
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    setLog(initialLog);
    setMessages(initialLog ? buildChatMessagesFromLog(initialLog) : []);
  }, [initialLog]);

  const refresh = useCallback(() => router.refresh(), [router]);

  const handleEntryUpdated = useCallback((updated: ExerciseEntry) => {
    setMessages((prev) =>
      prev.map((msg) =>
        msg.entries?.some((entry) => entry.id === updated.id)
          ? {
              ...msg,
              entries: msg.entries.map((entry) =>
                entry.id === updated.id ? updated : entry
              ),
            }
          : msg
      )
    );
  }, []);

  const handleFinish = () => {
    if (!log) return;

    startTransition(async () => {
      await finishSession(log.id);
      refresh();
    });
  };

  const handleSend = useCallback(
    (text: string) => {
      const optimisticId = `pending-${Date.now()}`;
      setMessages((prev) => [
        ...prev,
        { id: optimisticId, role: "user", text },
      ]);

      startTransition(async () => {
        try {
          const activeLog = log ?? (await createSession());
          const result = await sendMessage(activeLog.id, text);
          const lowConfidence =
            result.parsed.confidence < PARSE_CONFIDENCE_THRESHOLD;

          setMessages((prev) => {
            const withoutPending = prev.filter((m) => m.id !== optimisticId);
            const nextMessage: ChatMessageView = {
              id: result.message.id,
              role: "user",
              text: result.message.raw_text,
              entries: result.entries.length ? result.entries : undefined,
              confidence: result.parsed.confidence,
              parsePreview: lowConfidence
                ? buildParsePreviewEntries(result.parsed, result.parsed.confidence)
                : undefined,
            };
            return [...withoutPending, nextMessage];
          });
          refresh();
        } catch {
          setMessages((prev) => prev.filter((m) => m.id !== optimisticId));
        }
      });
    },
    [log, refresh]
  );

  const hasEntries = messages.some(
    (message) => message.entries?.length || message.parsePreview?.length
  );
  const showFinish =
    log?.status === "active" &&
    (log.exercise_entries.length > 0 || hasEntries);

  return (
    <section className="flex h-full min-h-0 flex-col bg-surface-subtle">
      <div className="flex shrink-0 items-center justify-between px-6 py-4">
        <div className="flex items-center gap-2 text-muted-foreground">
          <CalendarBlank className="size-5" aria-hidden />
          <span className="text-xs">{formatDisplayDate(todayDate)}</span>
        </div>
        {showFinish && (
          <Button
            variant="outline"
            size="sm"
            onClick={handleFinish}
            disabled={isPending}
          >
            Finish workout
          </Button>
        )}
      </div>

      {messages.length > 0 && (
        <ScrollArea className="min-h-0 flex-1 px-6">
          <div className="mx-auto flex max-w-2xl flex-col gap-3 pb-4">
            {messages.map((msg) => (
              <div key={msg.id} className="flex flex-col gap-2">
                {msg.text && <MessageBubble role={msg.role} text={msg.text} />}
                {msg.entries?.map((entry) => (
                  <div key={entry.id} id={`entry-${entry.id}`}>
                    <EditableEntry
                      entry={entry}
                      confidence={
                        msg.confidence ?? entry.parse_confidence ?? undefined
                      }
                      onUpdated={handleEntryUpdated}
                    />
                  </div>
                ))}
                {msg.parsePreview?.map((entry) => (
                  <ParsedConfirmation
                    key={entry.id}
                    exercise={entry.name}
                    sets={entry.sets}
                    setCount={entry.sets.length}
                    confidence={entry.parse_confidence ?? undefined}
                  />
                ))}
              </div>
            ))}
          </div>
        </ScrollArea>
      )}

      <SessionCompose
        layout={messages.length > 0 ? "footer" : "centered"}
        onSubmit={handleSend}
        loading={isPending}
        className={messages.length > 0 ? "pb-6" : "flex-1 pb-8"}
      />
    </section>
  );
}
