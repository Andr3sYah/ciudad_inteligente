import { createHash, timingSafeEqual } from "node:crypto";
import { runGeoSync } from "../../../../services/sync/geomedellin";

export const maxDuration = 90;

const digest = (value: string) => createHash("sha256").update(value).digest();

export async function POST(request: Request) {
  const secret = process.env.SYNC_SECRET;
  const connection = process.env.DATABASE_URL_INGEST;
  if (!secret || !connection) {
    return Response.json({ status: "unavailable" }, { status: 503 });
  }
  const authorization = request.headers.get("authorization");
  if (!authorization || !timingSafeEqual(digest(authorization), digest("Bearer " + secret))) {
    return Response.json({ status: "unauthorized" }, {
      status: 401, headers: { "WWW-Authenticate": "Bearer" },
    });
  }

  try {
    const result = await runGeoSync(connection, "http");
    const status = { ok: 200, busy: 409, source_error: 502, write_error: 503 }[result.status];
    return Response.json(result, { status });
  } catch {
    return Response.json({ status: "unavailable" }, { status: 503 });
  }
}
