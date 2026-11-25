import { Pool, type PoolClient } from "pg";
import { medellinBounds, type TerritoryCollection } from "@/config/map";

type TerritoryFeature = TerritoryCollection["features"][number];
type BoundaryRow = Omit<TerritoryFeature["properties"], "updatedAt"> & Pick<TerritoryFeature, "geometry"> & { updatedAt: Date | null };
let pool: Pool | undefined;

export async function GET() {
  const connection = process.env.DATABASE_URL;
  if (!connection) return Response.json({ error: "cartografia_no_disponible" }, { status: 503 });

  pool ??= new Pool({
    connectionString: connection,
    max: 3,
    connectionTimeoutMillis: 3_000,
    query_timeout: 5_000,
  }).on("error", reportIdleError);

  let client: PoolClient | undefined;
  let discard = false;
  try {
    client = await pool.connect();
    await client.query("BEGIN READ ONLY");
    await client.query("SET LOCAL ROLE ciudad_reader");
    await client.query("SET LOCAL statement_timeout = '4s'");
    const { west, south, east, north } = medellinBounds;
    const { rows } = await client.query<BoundaryRow>(
      `SELECT t.code, t.name, t.kind, s.name AS "sourceName", s.url AS "sourceUrl",
              s.license_url AS "licenseUrl", t.source_updated_at AS "updatedAt",
              public.ST_AsGeoJSON(public.ST_SimplifyPreserveTopology(t.geometry, 0.00008))::json AS geometry
       FROM ciudad.territories_in_bounds('05001', $1, $2, $3, $4) AS t
       JOIN ciudad.data_sources AS s ON s.key = t.source_key
       WHERE t.published AND s.license_url IS NOT NULL`,
      [west, south, east, north],
    );
    await client.query("COMMIT");
    const result: TerritoryCollection = {
      type: "FeatureCollection",
      features: rows.map(({ geometry, updatedAt, ...properties }) => ({
        type: "Feature", geometry, properties: { ...properties, updatedAt: updatedAt?.toISOString() ?? null },
      })),
    };
    return Response.json(result, { headers: { "Cache-Control": "public, max-age=60, s-maxage=300" } });
  } catch {
    discard = true;
    return Response.json({ error: "cartografia_no_disponible" }, { status: 503 });
  } finally {
    client?.release(discard);
  }
}

function reportIdleError() {
  console.error("Se cerró una conexión inactiva de cartografía.");
}
