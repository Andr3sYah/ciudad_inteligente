import { expect, it } from "vitest";
import { publicSecurityHeaders } from "../../src/lib/security-headers";

it("aplica cabeceras públicas sin bloquear la geolocalización usada por el mapa", () => {
  expect(publicSecurityHeaders).toEqual([
    { key: "X-Frame-Options", value: "DENY" },
    { key: "X-Content-Type-Options", value: "nosniff" },
    { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
    { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(self)" },
  ]);
});
