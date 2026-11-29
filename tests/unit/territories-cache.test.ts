import { expect, it } from "vitest";
import { jsonWithCache } from "../../src/lib/http-cache";

it("usa el mismo TTL diario para respuestas territoriales públicas", () => {
  const response = jsonWithCache({ type: "FeatureCollection", features: [] }, 300, 86_400);

  expect(response.headers.get("Cache-Control")).toBe("public, max-age=300, s-maxage=86400");
});
