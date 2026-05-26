import type { ExerciseEntry, SessionMessage, WorkoutLogWithDetails } from "@/lib/types";
import { PARSE_CONFIDENCE_THRESHOLD } from "@/lib/parser/constants";
import { parseWorkoutText } from "@/lib/parser";

export function groupEntriesByMessage(
  entries: ExerciseEntry[]
): Map<string, ExerciseEntry[]> {
  const map = new Map<string, ExerciseEntry[]>();

  for (const entry of entries) {
    if (!entry.session_message_id) continue;
    const list = map.get(entry.session_message_id) ?? [];
    list.push(entry);
    map.set(entry.session_message_id, list);
  }

  return map;
}

export function getOrphanEntries(entries: ExerciseEntry[]): ExerciseEntry[] {
  return entries.filter((entry) => !entry.session_message_id);
}

export interface ChatMessageView {
  id: string;
  role: "user" | "system";
  text: string;
  entries?: ExerciseEntry[];
  confidence?: number;
  parsePreview?: ExerciseEntry[];
}

export function buildChatMessagesFromLog(
  log: WorkoutLogWithDetails
): ChatMessageView[] {
  const entriesByMessage = groupEntriesByMessage(log.exercise_entries);

  return log.session_messages.map((msg: SessionMessage) => {
    const entries = entriesByMessage.get(msg.id);
    const confidence = entries?.[0]?.parse_confidence ?? undefined;

    if (msg.role === "user" && !entries?.length) {
      const parsed = parseWorkoutText(msg.raw_text);
      if (
        parsed.exercises.length > 0 &&
        parsed.confidence < PARSE_CONFIDENCE_THRESHOLD
      ) {
        return {
          id: msg.id,
          role: msg.role,
          text: msg.raw_text,
          confidence: parsed.confidence,
          parsePreview: parsed.exercises.map((exercise, index) => ({
            id: `preview-${msg.id}-${index}`,
            workout_log_id: log.id,
            session_message_id: msg.id,
            name: exercise.name,
            muscle_groups: null,
            sets: exercise.sets,
            source: "chat" as const,
            parse_confidence: parsed.confidence,
            created_at: msg.created_at,
            updated_at: msg.created_at,
          })),
        };
      }
    }

    return {
      id: msg.id,
      role: msg.role,
      text: msg.raw_text,
      entries,
      confidence,
    };
  });
}
