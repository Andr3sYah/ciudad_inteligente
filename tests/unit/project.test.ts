import { expect, it } from "vitest";
import { formatColombianNumber } from "../../src/config/project";

it("usa el separador decimal colombiano", () => {
  expect(formatColombianNumber(12.5)).toBe("12,5");
});
