import { randomUUID } from "node:crypto";
import { Client } from "pg";
import { collectMedellinTerritories, geomedellinUrl, type Territory } from "../sources/geomedellin";

async function stageTerritories(client: Client, territories: Territory[]) {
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
  return changed;
}

type RunResult =
  | { status: "busy" }
  | { status: "ok" | "source_error" | "write_error"; matched: number; excluded: number; changed: number };

export async function runGeoSync(connectionString: string, trigger: "cli" | "http"): Promise<RunResult> {
  const client = new Client({ connectionString, connectionTimeoutMillis: 8_000 });
  try {
    await client.connect();
    await client.query("BEGIN");
    await client.query("SET LOCAL statement_timeout = '8s'");
    await client.query("SET LOCAL idle_in_transaction_session_timeout = '90s'");
    const lock = await client.query<{ acquired: boolean; started_at: Date }>(
      "SELECT pg_try_advisory_xact_lock(hashtext('ciudad:geomedellin:05001')) AS acquired, clock_timestamp() AS started_at",
    );
    const run = lock.rows[0];
    if (!run.acquired) {
      await client.query("ROLLBACK");
      return { status: "busy" };
    }

    let status: "ok" | "source_error" | "write_error" = "ok";
    let batch: Awaited<ReturnType<typeof collectMedellinTerritories>> | undefined;
    let changed = 0;
    try {
      batch = await collectMedellinTerritories();
    } catch {
      status = "source_error";
    }

    if (batch) {
      await client.query("SAVEPOINT territory_write");
      try {
        changed = await stageTerritories(client, batch.territories);
      } catch {
        await client.query("ROLLBACK TO SAVEPOINT territory_write");
        status = "write_error";
      }
    }

    const matched = batch?.territories.length ?? 0;
    const excluded = batch?.exclusions.length ?? 0;
    await client.query(
      "INSERT INTO ciudad.geo_sync_runs (id, started_at, trigger, outcome, matched, excluded, changed) " +
      "VALUES ($1, $2, $3, $4, $5, $6, $7)",
      [randomUUID(), run.started_at, trigger, status, matched, excluded, changed],
    );
    await client.query("COMMIT");
    return { status, matched, excluded, changed };
  } finally {
    await client.end().catch(() => {});
  }
}
