CREATE EXTENSION IF NOT EXISTS postgis WITH SCHEMA public;

DO $roles$
BEGIN
  IF NOT EXISTS (SELECT FROM pg_roles WHERE rolname = 'ciudad_reader') THEN
    CREATE ROLE ciudad_reader NOLOGIN;
  END IF;
  IF NOT EXISTS (SELECT FROM pg_roles WHERE rolname = 'ciudad_ingest') THEN
    CREATE ROLE ciudad_ingest NOLOGIN;
  END IF;
END
$roles$;

CREATE TABLE ciudad.cities (
  divipola text PRIMARY KEY CHECK (divipola ~ '^[0-9]{5}$'),
  name text NOT NULL CHECK (btrim(name) <> '')
);

CREATE TABLE ciudad.data_sources (
  key text PRIMARY KEY CHECK (key ~ '^[a-z0-9_]+$'),
  name text NOT NULL CHECK (btrim(name) <> ''),
  url text NOT NULL CHECK (url LIKE 'https://%'),
  license_url text CHECK (license_url LIKE 'https://%')
);

CREATE TABLE ciudad.territories (
  city_code text NOT NULL REFERENCES ciudad.cities (divipola),
  kind text NOT NULL CHECK (kind IN ('comuna', 'corregimiento', 'barrio', 'vereda')),
  code text NOT NULL CHECK (btrim(code) <> ''),
  name text NOT NULL CHECK (btrim(name) <> ''),
  parent_kind text,
  parent_code text,
  source_key text NOT NULL REFERENCES ciudad.data_sources (key),
  source_updated_at timestamptz,
  geometry public.geometry(MultiPolygon, 4326) NOT NULL,
  published boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (city_code, kind, code),
  FOREIGN KEY (city_code, parent_kind, parent_code)
    REFERENCES ciudad.territories (city_code, kind, code),
  CHECK ((parent_kind IS NULL) = (parent_code IS NULL)),
  CHECK (parent_kind IS NULL OR
    (kind = 'barrio' AND parent_kind = 'comuna') OR
    (kind = 'vereda' AND parent_kind = 'corregimiento')),
  CHECK (NOT public.ST_IsEmpty(geometry) AND public.ST_IsValid(geometry))
);

CREATE INDEX territories_geometry_gist ON ciudad.territories USING gist (geometry);
CREATE INDEX territories_parent_idx ON ciudad.territories (city_code, parent_kind, parent_code);
CREATE INDEX territories_source_idx ON ciudad.territories (source_key);

ALTER TABLE ciudad.territories ENABLE ROW LEVEL SECURITY;
CREATE POLICY territories_public_read ON ciudad.territories
  FOR SELECT TO ciudad_reader USING (published);
CREATE POLICY territories_ingest ON ciudad.territories
  FOR ALL TO ciudad_ingest USING (true) WITH CHECK (true);

GRANT USAGE ON SCHEMA ciudad TO ciudad_reader, ciudad_ingest;
GRANT SELECT ON ciudad.cities, ciudad.data_sources, ciudad.territories TO ciudad_reader;
GRANT SELECT, INSERT, UPDATE ON ciudad.cities, ciudad.data_sources, ciudad.territories TO ciudad_ingest;

CREATE FUNCTION ciudad.territories_in_bounds(
  requested_city text,
  west double precision,
  south double precision,
  east double precision,
  north double precision
)
RETURNS SETOF ciudad.territories
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = pg_catalog
AS $query$
  SELECT t.*
  FROM ciudad.territories AS t
  WHERE t.city_code = requested_city AND t.published
    AND t.geometry OPERATOR(public.&&) public.ST_MakeEnvelope(west, south, east, north, 4326)
  ORDER BY t.kind, t.code
  LIMIT 500
$query$;
REVOKE ALL ON FUNCTION ciudad.territories_in_bounds(
  text, double precision, double precision, double precision, double precision
) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION ciudad.territories_in_bounds(
  text, double precision, double precision, double precision, double precision
) TO ciudad_reader;
