-- Allow multiple workout sessions (logs) per user per calendar day.

ALTER TABLE workout_logs
  DROP CONSTRAINT IF EXISTS workout_logs_user_id_date_key;

CREATE INDEX IF NOT EXISTS workout_logs_user_date_created_idx
  ON workout_logs (user_id, date, created_at DESC);
