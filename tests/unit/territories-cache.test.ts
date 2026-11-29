import { expect, it } from "vitest";
import { jsonWithCache } from "../../src/lib/http-cache";

it("usa el mismo TTL diario para respuestas territoriales públicas", () => {
  const response = jsonWithCache({ type: "FeatureCollection", features: [] }, 300, 86_400, 86_400);

  expect(response.headers.get("Cache-Control")).toBe(
    "public, max-age=300, s-maxage=86400, stale-while-revalidate=86400",
  );
});

it("permite revalidar en segundo plano sin repetir consultas a Neon", () => {
  const response = jsonWithCache(
    { type: "FeatureCollection", features: [] },
    15,
    300,
    300,
  );

  expect(response.headers.get("Cache-Control")).toBe(
    "public, max-age=15, s-maxage=300, stale-while-revalidate=300",
  );
});
