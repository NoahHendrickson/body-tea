import type { ExerciseEntry } from "@/lib/types";

const KEYWORD_CATEGORIES: Array<{ pattern: RegExp; label: string }> = [
  { pattern: /\b(bench|press|incline|fly|push.?up|chest|pec)\b/i, label: "Chest" },
  { pattern: /\b(shoulder|overhead|ohp|lateral|raise|delt)\b/i, label: "Shoulder" },
  { pattern: /\b(curl|tricep|bicep|arm|skull|pushdown)\b/i, label: "Arms" },
  { pattern: /\b(squat|leg|lunge|deadlift|hamstring|calf|glute)\b/i, label: "Legs" },
  { pattern: /\b(crunch|ab|core|plank|sit.?up)\b/i, label: "Abs" },
  { pattern: /\b(run|jog|walk|mile|cardio|cycle|bike|row)\b/i, label: "Cardio" },
];

function categorizeEntry(entry: ExerciseEntry): string | null {
  const text = `${entry.name} ${JSON.stringify(entry.sets)}`;
  for (const { pattern, label } of KEYWORD_CATEGORIES) {
    if (pattern.test(text)) return label;
  }
  return null;
}

function formatCategoryList(categories: string[]): string {
  if (categories.length === 1) return categories[0];
  if (categories.length === 2) return `${categories[0]} and ${categories[1]}`;
  const last = categories[categories.length - 1];
  const rest = categories.slice(0, -1).join(", ");
  return `${rest}, and ${last}`;
}

export function generateDayTitle(entries: ExerciseEntry[]): string {
  if (!entries.length) return "Workout";

  const counts = new Map<string, number>();
  for (const entry of entries) {
    const category = categorizeEntry(entry);
    if (category) {
      counts.set(category, (counts.get(category) ?? 0) + 1);
    }
  }

  const sorted = [...counts.entries()].sort((a, b) => b[1] - a[1]);
  if (!sorted.length) return "Workout";

  const categories = sorted.map(([label]) => label);
  return `${formatCategoryList(categories)} Day`;
}

export function inferMuscleGroups(name: string): string[] {
  const groups: string[] = [];
  const text = name.toLowerCase();
  for (const { pattern, label } of KEYWORD_CATEGORIES) {
    if (pattern.test(text)) groups.push(label.toLowerCase());
  }
  return groups;
}
