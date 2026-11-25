import { Client } from "pg";
import type { GeoSyncRun } from "../../types/geo-sync";

export async function readGeoSyncHistory(connectionString: string): Promise<GeoSyncRun[]> {
  const client = new Client({ connectionString, connectionTimeoutMillis: 3_000, query_timeout: 5_000 });
  try {
    await client.connect();
    await client.query("BEGIN READ ONLY");
    await client.query("SET LOCAL ROLE ciudad_ingest");
    await client.query("SET LOCAL statement_timeout = '4s'");
    const { rows } = await client.query<Omit<GeoSyncRun, "finishedAt"> & { finishedAt: Date }>(
      `SELECT id, finished_at AS "finishedAt", trigger, outcome, matched, excluded, changed
       FROM ciudad.geo_sync_runs
       ORDER BY finished_at DESC, id DESC
       LIMIT 30`,
    );
    await client.query("COMMIT");
    return rows.map((row) => ({ ...row, finishedAt: row.finishedAt.toISOString() }));
  } finally {
    await client.end().catch(() => {});
  }
}
