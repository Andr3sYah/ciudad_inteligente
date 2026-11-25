import { Pool, type PoolClient } from "pg";
import population from "@/data/population-reference.json";
import { medellinBounds, type TerritoryCollection } from "@/config/map";

type TerritoryFeature = TerritoryCollection["features"][number];
type BoundaryRow = Omit<TerritoryFeature["properties"], "updatedAt"> & Pick<TerritoryFeature, "geometry"> & { updatedAt: Date | null };
let pool: Pool | undefined;
const populationReference = population as TerritoryCollection;
const featureKey = ({ properties }: TerritoryFeature) => properties.kind + ":" + properties.code;

function territoryResponse(data: TerritoryCollection, maxAge = 60) {
  return Response.json(data, { headers: { "Cache-Control": "public, max-age=" + maxAge + ", s-maxage=" + maxAge } });
}

export async function GET() {
  const connection = process.env.DATABASE_URL?.trim();
  if (!connection) return territoryResponse(populationReference);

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
    const features = new Map(populationReference.features.map((feature) => [featureKey(feature), feature]));
    for (const { geometry, updatedAt, ...properties } of rows) {
      const key = properties.kind + ":" + properties.code;
      if (features.has(key)) continue;
      features.set(key, { type: "Feature", geometry, properties: { ...properties, updatedAt: updatedAt?.toISOString() ?? null } });
    }
    const result: TerritoryCollection = {
      type: "FeatureCollection",
      features: [...features.values()],
    };
    return territoryResponse(result);
  } catch {
    discard = true;
    return territoryResponse(populationReference, 15);
  } finally {
    client?.release(discard);
  }
}

function reportIdleError() {
  console.error("Se cerró una conexión inactiva de cartografía.");
}
