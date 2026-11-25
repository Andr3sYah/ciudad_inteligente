import { parse } from "csv-parse/sync";
import { z } from "zod";
import type { SecurityObservation } from "../../config/security";

const rowSchema = z.object({
  Fecha_hecho: z.string().regex(/^20\d{2}$/).transform(Number),
  Conducta: z.string().trim().min(1).max(120),
  Cantidad_casos: z.string().regex(/^(0|[1-9]\d*)$/).transform(Number).pipe(z.number().int().nonnegative()),
}).strict();

export function parseAnnualSecurity(csv: string): SecurityObservation[] {
  const rows = z.array(rowSchema).min(1).parse(parse(csv, {
    bom: true,
    columns: true,
    skip_empty_lines: true,
    max_record_size: 512,
  }));
  const seen = new Set<string>();
  const results = rows.map(({ Fecha_hecho: year, Conducta: category, Cantidad_casos: count }) => {
    const key = year + ":" + category;
    if (seen.has(key)) throw new Error("Conducta y año duplicados en el consolidado");
    seen.add(key);
    return { year, category, count };
  });
  return results.sort((a, b) => a.category.localeCompare(b.category, "es-CO") || a.year - b.year);
}
