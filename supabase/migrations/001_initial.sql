-- Body Tea initial schema (Phase 1 tables + Phase 3 placeholders)

CREATE TABLE workout_logs (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id       UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  date          DATE NOT NULL,
  title         TEXT,
  status        TEXT NOT NULL DEFAULT 'active'
                CHECK (status IN ('active', 'completed')),
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (user_id, date)
);

CREATE TABLE session_messages (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workout_log_id  UUID NOT NULL REFERENCES workout_logs(id) ON DELETE CASCADE,
  role            TEXT NOT NULL CHECK (role IN ('user', 'system')),
  raw_text        TEXT NOT NULL,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE exercise_entries (
  id                 UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workout_log_id     UUID NOT NULL REFERENCES workout_logs(id) ON DELETE CASCADE,
  session_message_id UUID REFERENCES session_messages(id) ON DELETE SET NULL,
  name               TEXT NOT NULL,
  muscle_groups      TEXT[],
  sets               JSONB NOT NULL DEFAULT '[]',
  source             TEXT NOT NULL DEFAULT 'chat'
                     CHECK (source IN ('chat', 'strava', 'manual')),
  parse_confidence   REAL,
  created_at         TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at         TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Phase 3 (schema only, not wired in Phase 1)
CREATE TABLE strava_connections (
  user_id         UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  athlete_id      BIGINT NOT NULL,
  access_token    TEXT NOT NULL,
  refresh_token   TEXT NOT NULL,
  expires_at      TIMESTAMPTZ NOT NULL,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE strava_activities (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id         UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  workout_log_id  UUID REFERENCES workout_logs(id) ON DELETE SET NULL,
  strava_id       BIGINT NOT NULL UNIQUE,
  name            TEXT,
  type            TEXT,
  distance_m      REAL,
  duration_s      INTEGER,
  raw_payload     JSONB,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE exercise_catalog (
  id                  INTEGER PRIMARY KEY,
  name                TEXT NOT NULL,
  muscles             INTEGER[],
  muscles_secondary   INTEGER[],
  category            INTEGER,
  fetched_at          TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- updated_at trigger
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER workout_logs_updated_at
  BEFORE UPDATE ON workout_logs
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TRIGGER exercise_entries_updated_at
  BEFORE UPDATE ON exercise_entries
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- RLS
ALTER TABLE workout_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE session_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE exercise_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE strava_connections ENABLE ROW LEVEL SECURITY;
ALTER TABLE strava_activities ENABLE ROW LEVEL SECURITY;
ALTER TABLE exercise_catalog ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users manage own logs"
  ON workout_logs FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users manage own messages"
  ON session_messages FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM workout_logs wl
      WHERE wl.id = session_messages.workout_log_id
        AND wl.user_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM workout_logs wl
      WHERE wl.id = session_messages.workout_log_id
        AND wl.user_id = auth.uid()
    )
  );

CREATE POLICY "Users manage own entries"
  ON exercise_entries FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM workout_logs wl
      WHERE wl.id = exercise_entries.workout_log_id
        AND wl.user_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM workout_logs wl
      WHERE wl.id = exercise_entries.workout_log_id
        AND wl.user_id = auth.uid()
    )
  );

CREATE POLICY "Users manage own strava connections"
  ON strava_connections FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users manage own strava activities"
  ON strava_activities FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Authenticated users read exercise catalog"
  ON exercise_catalog FOR SELECT
  TO authenticated
  USING (true);

-- Realtime
ALTER PUBLICATION supabase_realtime ADD TABLE exercise_entries;
ALTER PUBLICATION supabase_realtime ADD TABLE session_messages;
ALTER PUBLICATION supabase_realtime ADD TABLE workout_logs;

-- Grants for Data API
GRANT ALL ON workout_logs TO authenticated;
GRANT ALL ON session_messages TO authenticated;
GRANT ALL ON exercise_entries TO authenticated;
GRANT ALL ON strava_connections TO authenticated;
GRANT ALL ON strava_activities TO authenticated;
GRANT SELECT ON exercise_catalog TO authenticated;
