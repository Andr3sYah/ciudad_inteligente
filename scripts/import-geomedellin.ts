import { Client } from "pg";
import {
  collectMedellinTerritories,
  geomedellinUrl,
  type Territory,
} from "../src/services/sources/geomedellin";

async function stageTerritories(connectionString: string, territories: Territory[]) {
  const client = new Client({ connectionString, connectionTimeoutMillis: 10_000 });
  try {
    await client.connect();
    await client.query("BEGIN");
    await client.query("SET LOCAL statement_timeout = '30s'");
    await client.query("SELECT pg_advisory_xact_lock(hashtext('ciudad:geomedellin:05001'))");
    await client.query("INSERT INTO ciudad.cities VALUES ('05001', 'Medellín') ON CONFLICT DO NOTHING");
    await client.query(
      "INSERT INTO ciudad.data_sources (key, name, url) VALUES ('geomedellin', 'GeoMedellín', $1) ON CONFLICT DO NOTHING",
      [geomedellinUrl],
    );

    let changed = 0;
    for (let start = 0; start < territories.length; start += 20) {
      const rows = territories.slice(start, start + 20);
      const result = await client.query(
        "INSERT INTO ciudad.territories AS existing " +
        "(city_code, kind, code, name, parent_kind, parent_code, source_key, source_updated_at, geometry) " +
        "SELECT '05001', kind, code, name, parent_kind, parent_code, 'geomedellin', source_updated_at, " +
        "public.ST_Multi(public.ST_GeomFromGeoJSON(geometry)) FROM jsonb_to_recordset($1::jsonb) " +
        "AS input(kind text, code text, name text, parent_kind text, parent_code text, " +
        "source_updated_at timestamptz, geometry jsonb) " +
        "ON CONFLICT (city_code, kind, code) DO UPDATE SET name = excluded.name, " +
        "parent_kind = excluded.parent_kind, parent_code = excluded.parent_code, " +
        "source_updated_at = excluded.source_updated_at, geometry = excluded.geometry, updated_at = now() " +
        "WHERE NOT existing.published AND existing.source_key = excluded.source_key " +
        "AND (existing.name, existing.parent_kind, existing.parent_code, existing.source_updated_at, existing.geometry) " +
        "IS DISTINCT FROM (excluded.name, excluded.parent_kind, excluded.parent_code, excluded.source_updated_at, excluded.geometry)",
        [JSON.stringify(rows)],
      );
      changed += result.rowCount ?? 0;
    }
    await client.query("COMMIT");
    return changed;
  } finally {
    await client.end();
  }
}

async function main() {
  const args = process.argv.slice(2);
  if (args.length > 1 || (args.length === 1 && args[0] !== "--stage")) {
    throw new Error("Usa npm run geo:import con la opción -- --stage para almacenar borradores");
  }
  const stage = args[0] === "--stage";
  const connectionString = process.env.DATABASE_URL_INGEST;
  if (stage && !connectionString) throw new Error("Falta DATABASE_URL_INGEST");
  const { territories, exclusions } = await collectMedellinTerritories();
  const counts: Record<string, number> = {};
  for (const row of territories) counts[row.kind] = (counts[row.kind] ?? 0) + 1;
  console.log("Territorios conciliados", counts, "| Excluidos por código", exclusions.length);
  if (connectionString && stage) {
    const changed = await stageTerritories(connectionString, territories);
    console.log("Borradores insertados o actualizados", changed);
  }
}

main().catch((error: unknown) => {
  if (error instanceof Error && "code" in error) {
    console.error("Falló la importación. Código:", error.code);
  } else {
    console.error(error instanceof Error ? error.message : "Falló la importación territorial");
  }
  process.exitCode = 1;
});
