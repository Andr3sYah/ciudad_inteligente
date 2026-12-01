import { describe, expect, it } from "vitest";
import { buildRobotsTxt, buildSitemapXml, publicBaseUrl, publicRoutes } from "../../src/lib/public-discovery";

describe("descubrimiento público", () => {
  it("rechaza hosts sin formato válido y conserva el origen de la solicitud", () => {
    expect(publicBaseUrl("http://127.0.0.1:3190/sitemap.xml", "evil.test/path", "https"))
      .toBe("http://127.0.0.1:3190");
  });

  it("usa el host y protocolo reenviados válidos", () => {
    expect(publicBaseUrl("https://preview.vercel.app/sitemap.xml", "ciudad.example.com", "https"))
      .toBe("https://ciudad.example.com");
  });

  it("genera robots con sitemap y bloquea rutas API", () => {
    const robots = buildRobotsTxt("https://ciudad.example.com");
    expect(robots).toContain("Allow: /\n");
    expect(robots).toContain("Disallow: /api/\n");
    expect(robots).toContain("Sitemap: https://ciudad.example.com/sitemap.xml");
  });

  it("incluye las rutas públicas y todas las ciudades sin credenciales", () => {
    const sitemap = buildSitemapXml("https://ciudad.example.com");
    for (const route of publicRoutes) {
      expect(sitemap).toContain(`https://ciudad.example.com${route === "/" ? "/" : route}`);
    }
    expect(sitemap).toContain("https://ciudad.example.com/ciudades/bogota");
    expect(sitemap).toContain("https://ciudad.example.com/ciudades/bucaramanga");
    expect(sitemap.match(/<url>/g)).toHaveLength(publicRoutes.length + 21);
  });
});
