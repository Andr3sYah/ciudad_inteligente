import { cities } from "../config/cities";

export const publicRoutes = [
  "/",
  "/mapa",
  "/zonas",
  "/ciudades",
  "/comparador",
  "/seguridad",
  "/ruido",
  "/costo-de-vida",
  "/datos",
] as const;

export function publicBaseUrl(requestUrl: string, host?: string | null, protocol?: string | null) {
  const fallback = new URL(requestUrl);
  const safeHost = host?.trim().split(",")[0].trim();
  if (!safeHost || !/^[a-z0-9.-]+(?::[0-9]+)?$/i.test(safeHost)) return fallback.origin;
  const safeProtocol = protocol === "http" ? "http" : "https";
  return `${safeProtocol}://${safeHost}`;
}

export function buildRobotsTxt(baseUrl: string) {
  return `User-agent: *\nAllow: /\nDisallow: /api/\n\nSitemap: ${baseUrl}/sitemap.xml\n`;
}

export function buildSitemapXml(baseUrl: string) {
  const paths = [
    ...publicRoutes,
    ...cities.map(({ slug }) => `/ciudades/${slug}`),
  ];
  const urlEntries = paths.map((path) => {
    const location = new URL(path, baseUrl + "/").toString();
    return `  <url>\n    <loc>${location.replace(/&/g, "&amp;")}</loc>\n  </url>`;
  }).join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urlEntries}\n</urlset>\n`;
}
