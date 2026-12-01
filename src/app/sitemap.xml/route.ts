import { buildSitemapXml, publicBaseUrl } from "../../lib/public-discovery";

export function GET(request: Request) {
  const baseUrl = publicBaseUrl(
    request.url,
    request.headers.get("x-forwarded-host") ?? request.headers.get("host"),
    request.headers.get("x-forwarded-proto"),
  );
  return new Response(buildSitemapXml(baseUrl), {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, max-age=300, s-maxage=86400",
    },
  });
}
