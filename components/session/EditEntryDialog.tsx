"use client";

import { useEffect, useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { DistanceUnit, ExerciseEntry, Set, WeightUnit } from "@/lib/types";
import { buildUniformSets } from "@/lib/sets";
import { cn } from "@/lib/utils";

interface EditEntryDialogProps {
  entry: ExerciseEntry;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (data: { name: string; sets: Set[] }) => Promise<void>;
}

type EntryKind = "weighted" | "reps" | "distance";

function getEntryKind(sets: Set[]): EntryKind {
  const first = sets[0];
  if (!first) return "reps";
  if (first.distance != null) return "distance";
  if (first.weight != null) return "weighted";
  return "reps";
}

const selectClassName = cn(
  "h-8 w-full rounded-lg border border-input bg-transparent px-2.5 py-1 text-base transition-colors outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 dark:bg-input/30"
);

export function EditEntryDialog({
  entry,
  open,
  onOpenChange,
  onSave,
}: EditEntryDialogProps) {
  const kind = getEntryKind(entry.sets);
  const first = entry.sets[0] ?? {};

  const [name, setName] = useState(entry.name);
  const [setCount, setSetCount] = useState(String(entry.sets.length || 1));
  const [reps, setReps] = useState(String(first.reps ?? ""));
  const [weight, setWeight] = useState(String(first.weight ?? ""));
  const [unit, setUnit] = useState<WeightUnit>(first.unit ?? "lb");
  const [distance, setDistance] = useState(String(first.distance ?? ""));
  const [distanceUnit, setDistanceUnit] = useState<DistanceUnit>(
    first.distanceUnit ?? "miles"
  );
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    if (!open) return;
    const initial = entry.sets[0] ?? {};
    setName(entry.name);
    setSetCount(String(entry.sets.length || 1));
    setReps(String(initial.reps ?? ""));
    setWeight(String(initial.weight ?? ""));
    setUnit(initial.unit ?? "lb");
    setDistance(String(initial.distance ?? ""));
    setDistanceUnit(initial.distanceUnit ?? "miles");
  }, [open, entry]);

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();

    startTransition(async () => {
      let sets: Set[];
      if (kind === "distance") {
        sets = [{ distance: Number(distance), distanceUnit }];
      } else if (kind === "weighted") {
        sets = buildUniformSets(Number(setCount), {
          reps: Number(reps),
          weight: Number(weight),
          unit,
        });
      } else {
        sets = [{ reps: Number(reps) }];
      }

      await onSave({ name: name.trim(), sets });
      onOpenChange(false);
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>Edit exercise</DialogTitle>
          </DialogHeader>

          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="edit-entry-name">Exercise</Label>
              <Input
                id="edit-entry-name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                required
              />
            </div>

            {kind === "weighted" && (
              <>
                <div className="grid grid-cols-3 gap-2">
                  <div className="grid gap-2">
                    <Label htmlFor="edit-entry-sets">Sets</Label>
                    <Input
                      id="edit-entry-sets"
                      type="number"
                      min={1}
                      value={setCount}
                      onChange={(event) => setSetCount(event.target.value)}
                      required
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="edit-entry-reps">Reps</Label>
                    <Input
                      id="edit-entry-reps"
                      type="number"
                      min={1}
                      value={reps}
                      onChange={(event) => setReps(event.target.value)}
                      required
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="edit-entry-weight">Weight</Label>
                    <Input
                      id="edit-entry-weight"
                      type="number"
                      min={0}
                      step="0.5"
                      value={weight}
                      onChange={(event) => setWeight(event.target.value)}
                      required
                    />
                  </div>
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="edit-entry-unit">Unit</Label>
                  <select
                    id="edit-entry-unit"
                    value={unit}
                    onChange={(event) => setUnit(event.target.value as WeightUnit)}
                    className={selectClassName}
                  >
                    <option value="lb">lb</option>
                    <option value="kg">kg</option>
                  </select>
                </div>
              </>
            )}

            {kind === "reps" && (
              <div className="grid gap-2">
                <Label htmlFor="edit-entry-reps-only">Reps</Label>
                <Input
                  id="edit-entry-reps-only"
                  type="number"
                  min={1}
                  value={reps}
                  onChange={(event) => setReps(event.target.value)}
                  required
                />
              </div>
            )}

            {kind === "distance" && (
              <div className="grid grid-cols-2 gap-2">
                <div className="grid gap-2">
                  <Label htmlFor="edit-entry-distance">Distance</Label>
                  <Input
                    id="edit-entry-distance"
                    type="number"
                    min={0}
                    step="0.1"
                    value={distance}
                    onChange={(event) => setDistance(event.target.value)}
                    required
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="edit-entry-distance-unit">Unit</Label>
                  <select
                    id="edit-entry-distance-unit"
                    value={distanceUnit}
                    onChange={(event) =>
                      setDistanceUnit(event.target.value as DistanceUnit)
                    }
                    className={selectClassName}
                  >
                    <option value="miles">miles</option>
                    <option value="km">km</option>
                  </select>
                </div>
              </div>
            )}
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isPending}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isPending}>
              Save
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
