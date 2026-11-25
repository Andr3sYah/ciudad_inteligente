CREATE TABLE ciudad.geo_sync_runs (
  id uuid PRIMARY KEY,
  started_at timestamptz NOT NULL,
  finished_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  trigger text NOT NULL CHECK (trigger IN ('cli', 'http')),
  outcome text NOT NULL CHECK (outcome IN ('ok', 'source_error', 'write_error')),
  matched integer NOT NULL CHECK (matched >= 0),
  excluded integer NOT NULL CHECK (excluded >= 0),
  changed integer NOT NULL CHECK (changed >= 0 AND changed <= matched),
  CHECK (finished_at >= started_at),
  CHECK (outcome = 'ok' OR changed = 0)
);

CREATE INDEX geo_sync_runs_finished_at_idx ON ciudad.geo_sync_runs (finished_at DESC);
GRANT SELECT, INSERT ON ciudad.geo_sync_runs TO ciudad_ingest;
