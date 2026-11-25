import { isAuthorized } from "../../../../lib/bearer";
import { readGeoSyncHistory } from "../../../../services/sync/history";

const headers = { "Cache-Control": "private, no-store" };

export async function GET(request: Request) {
  const secret = process.env.AUTH_SECRET;
  const connection = process.env.DATABASE_URL_INGEST;
  if (!secret || !connection) {
    return Response.json({ status: "unavailable" }, { status: 503, headers });
  }

  if (!isAuthorized(request, secret)) {
    return Response.json({ status: "unauthorized" }, {
      status: 401, headers: { ...headers, "WWW-Authenticate": "Bearer" },
    });
  }

  try {
    return Response.json({ runs: await readGeoSyncHistory(connection) }, { headers });
  } catch {
    return Response.json({ status: "unavailable" }, { status: 503, headers });
  }
}
