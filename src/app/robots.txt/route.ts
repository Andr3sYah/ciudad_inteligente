import { buildRobotsTxt, publicBaseUrl } from "../../lib/public-discovery";

export function GET(request: Request) {
  const baseUrl = publicBaseUrl(
    request.url,
    request.headers.get("x-forwarded-host") ?? request.headers.get("host"),
    request.headers.get("x-forwarded-proto"),
  );
  return new Response(buildRobotsTxt(baseUrl), {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=300, s-maxage=86400",
    },
  });
}
