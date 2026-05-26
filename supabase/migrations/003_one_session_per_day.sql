-- Restore one workout session (log) per user per calendar day.

WITH ranked AS (
  SELECT
    wl.id,
    FIRST_VALUE(wl.id) OVER (
      PARTITION BY wl.user_id, wl.date
      ORDER BY (
        SELECT COUNT(*)
        FROM exercise_entries ee
        WHERE ee.workout_log_id = wl.id
      ) DESC,
      wl.created_at ASC
    ) AS keeper_id,
    ROW_NUMBER() OVER (
      PARTITION BY wl.user_id, wl.date
      ORDER BY (
        SELECT COUNT(*)
        FROM exercise_entries ee
        WHERE ee.workout_log_id = wl.id
      ) DESC,
      wl.created_at ASC
    ) AS rn
  FROM workout_logs wl
),
dupes AS (
  SELECT id, keeper_id FROM ranked WHERE rn > 1
)
UPDATE session_messages sm
SET workout_log_id = d.keeper_id
FROM dupes d
WHERE sm.workout_log_id = d.id;

WITH ranked AS (
  SELECT
    wl.id,
    FIRST_VALUE(wl.id) OVER (
      PARTITION BY wl.user_id, wl.date
      ORDER BY (
        SELECT COUNT(*)
        FROM exercise_entries ee
        WHERE ee.workout_log_id = wl.id
      ) DESC,
      wl.created_at ASC
    ) AS keeper_id,
    ROW_NUMBER() OVER (
      PARTITION BY wl.user_id, wl.date
      ORDER BY (
        SELECT COUNT(*)
        FROM exercise_entries ee
        WHERE ee.workout_log_id = wl.id
      ) DESC,
      wl.created_at ASC
    ) AS rn
  FROM workout_logs wl
),
dupes AS (
  SELECT id, keeper_id FROM ranked WHERE rn > 1
)
UPDATE exercise_entries ee
SET workout_log_id = d.keeper_id
FROM dupes d
WHERE ee.workout_log_id = d.id;

WITH ranked AS (
  SELECT
    wl.id,
    ROW_NUMBER() OVER (
      PARTITION BY wl.user_id, wl.date
      ORDER BY (
        SELECT COUNT(*)
        FROM exercise_entries ee
        WHERE ee.workout_log_id = wl.id
      ) DESC,
      wl.created_at ASC
    ) AS rn
  FROM workout_logs wl
)
DELETE FROM workout_logs wl
USING ranked r
WHERE wl.id = r.id
  AND r.rn > 1;

ALTER TABLE workout_logs
  ADD CONSTRAINT workout_logs_user_id_date_key UNIQUE (user_id, date);
