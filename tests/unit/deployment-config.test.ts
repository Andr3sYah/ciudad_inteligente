import { expect, it } from "vitest";
import { inspectPublicDatabase } from "../../src/lib/deployment-config";

it("permite la publicación pública sin URL de base de datos", () => {
  expect(inspectPublicDatabase(undefined)).toBe("sin configurar");
  expect(inspectPublicDatabase("  ")).toBe("sin configurar");
});

it("rechaza URLs públicas con formato PostgreSQL inválido", () => {
  expect(inspectPublicDatabase("invalid")).toBe("URL inválida");
  expect(inspectPublicDatabase("https://example.com/database")).toBe("URL de PostgreSQL inválida");
});

it("acepta protocolos PostgreSQL configurables", () => {
  expect(inspectPublicDatabase("postgresql://reader:secret@example.com/db")).toBe("verificada");
  expect(inspectPublicDatabase("postgres://reader:secret@example.com/db")).toBe("verificada");
});
