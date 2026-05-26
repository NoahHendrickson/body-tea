import { z } from "zod";

export const SetSchema = z.object({
  reps: z.number().optional(),
  weight: z.number().optional(),
  unit: z.enum(["lb", "kg"]).optional(),
  distance: z.number().optional(),
  distanceUnit: z.enum(["miles", "km", "m"]).optional(),
  duration: z.number().optional(),
  rpe: z.number().min(1).max(10).optional(),
});

export const ParsedExerciseSchema = z.object({
  name: z.string(),
  sets: z.array(SetSchema),
});

export const ParsedWorkoutSchema = z.object({
  exercises: z.array(ParsedExerciseSchema),
  confidence: z.number().min(0).max(1),
});

export type ParsedWorkout = z.infer<typeof ParsedWorkoutSchema>;
