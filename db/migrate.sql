\set ON_ERROR_STOP on
BEGIN;
SELECT pg_advisory_xact_lock(hashtext('ciudad_inteligente:migrations'));
CREATE SCHEMA IF NOT EXISTS ciudad;
REVOKE ALL ON SCHEMA ciudad FROM PUBLIC;
CREATE TABLE IF NOT EXISTS ciudad.schema_migrations (
  version integer PRIMARY KEY,
  applied_at timestamptz NOT NULL DEFAULT now()
);

SELECT NOT EXISTS (SELECT 1 FROM ciudad.schema_migrations WHERE version = 1) AS pending \gset
\if :pending
  \ir migrations/001_reference.sql
  INSERT INTO ciudad.schema_migrations (version) VALUES (1);
\endif
SELECT NOT EXISTS (SELECT 1 FROM ciudad.schema_migrations WHERE version = 2) AS pending \gset
\if :pending
  \ir migrations/002_geo_sync_runs.sql
  INSERT INTO ciudad.schema_migrations (version) VALUES (2);
\endif
COMMIT;
