import type { Set, WeightUnit } from "@/lib/types";

export function buildUniformSets(setCount: number, template: Set): Set[] {
  return Array.from({ length: setCount }, () => ({ ...template }));
}

export function buildWeightedSets(
  setCount: number,
  reps: number,
  weight?: number,
  unit?: WeightUnit
): Set[] {
  const template: Set = { reps };
  if (weight != null) {
    template.weight = weight;
    template.unit = unit ?? "lb";
  }
  return buildUniformSets(setCount, template);
}
