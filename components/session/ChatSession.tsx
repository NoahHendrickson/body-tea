"use client";

import { useCallback, useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { finishSession, sendMessage, startSession } from "@/app/actions/session";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { PARSE_CONFIDENCE_THRESHOLD } from "@/lib/parser";
import {
  buildChatMessagesFromLog,
  type ChatMessageView,
} from "@/lib/session-view";
import type { ExerciseEntry, WorkoutLogWithDetails } from "@/lib/types";
import { MessageBubble } from "./MessageBubble";
import { EditableEntry } from "./EditableEntry";
import { ParsedConfirmation } from "./ParsedConfirmation";
import { SessionCompose } from "./SessionCompose";

interface ChatSessionProps {
  log: WorkoutLogWithDetails;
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

export function ChatSession({ log }: ChatSessionProps) {
  const router = useRouter();
  const [messages, setMessages] = useState<ChatMessageView[]>(() =>
    buildChatMessagesFromLog(log)
  );
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    setMessages(buildChatMessagesFromLog(log));
  }, [log]);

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

  const handleStart = () => {
    startTransition(async () => {
      await startSession(log.id);
      refresh();
    });
  };

  const handleFinish = () => {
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
          const result = await sendMessage(log.id, text);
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
    [log.id, refresh]
  );

  const isEmpty = messages.length === 0;

  if (isEmpty) {
    return (
      <SessionCompose
        onSubmit={handleSend}
        loading={isPending}
      />
    );
  }

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between border-b border-border px-6 py-3">
        <h1 className="text-lg font-medium">{log.title ?? "Workout"}</h1>
        {log.status === "active" ? (
          <Button
            variant="outline"
            size="sm"
            onClick={handleFinish}
            disabled={isPending}
          >
            Finish workout
          </Button>
        ) : (
          <Button size="sm" onClick={handleStart} disabled={isPending}>
            Continue session
          </Button>
        )}
      </div>

      <ScrollArea className="flex-1 px-6 py-4">
        <div className="mx-auto flex max-w-2xl flex-col gap-3">
          {messages.map((msg) => (
            <div key={msg.id} className="flex flex-col gap-2">
              {msg.text && <MessageBubble role={msg.role} text={msg.text} />}
              {msg.entries?.map((entry) => (
                <div key={entry.id} id={`entry-${entry.id}`}>
                  <EditableEntry
                    entry={entry}
                    confidence={msg.confidence ?? entry.parse_confidence ?? undefined}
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

      <SessionCompose
        layout="footer"
        onSubmit={handleSend}
        loading={isPending}
      />
    </div>
  );
}
