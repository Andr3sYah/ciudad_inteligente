import { collectMedellinTerritories } from "../src/services/sources/geomedellin";
import { runGeoSync } from "../src/services/sync/geomedellin";

async function main() {
  const args = process.argv.slice(2);
  if (args.length > 1 || (args.length === 1 && args[0] !== "--stage")) {
    throw new Error("Usa npm run geo:import con la opción -- --stage para almacenar borradores");
  }
  const stage = args[0] === "--stage";
  const connectionString = process.env.DATABASE_URL_INGEST;
  if (stage && !connectionString) throw new Error("Falta DATABASE_URL_INGEST");
  if (connectionString && stage) {
    const result = await runGeoSync(connectionString, "cli");
    console.log("Sincronización", result);
    if (result.status !== "ok") process.exitCode = 1;
    return;
  }
  const { territories, exclusions } = await collectMedellinTerritories();
  const counts: Record<string, number> = {};
  for (const row of territories) counts[row.kind] = (counts[row.kind] ?? 0) + 1;
  console.log("Territorios conciliados", counts, "| Excluidos por código", exclusions.length);
}

main().catch(() => {
  console.error("Falló la importación territorial. Revisa el comando y la configuración de ingesta.");
  process.exitCode = 1;
});
