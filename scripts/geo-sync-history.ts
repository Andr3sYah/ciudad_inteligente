import { existsSync } from "node:fs";
import { readGeoSyncHistory } from "../src/services/sync/history";

async function main() {
  if (existsSync(".env")) process.loadEnvFile(".env");
  const connection = process.env.DATABASE_URL_INGEST;
  if (!connection?.trim()) {
    console.error("Falta DATABASE_URL_INGEST.");
    process.exitCode = 1;
    return;
  }

  const runs = await readGeoSyncHistory(connection);
  if (runs.length === 0) {
    console.log("Todavía no hay ejecuciones registradas.");
    return;
  }

  const date = new Intl.DateTimeFormat("es-CO", {
    dateStyle: "medium", timeStyle: "short", timeZone: "America/Bogota",
  });
  const outcomes = { ok: "Completada", source_error: "Error de fuente", write_error: "Error de escritura" };
  console.table(runs.map((run) => ({
    Finalización: date.format(new Date(run.finishedAt)),
    Origen: run.trigger.toUpperCase(),
    Resultado: outcomes[run.outcome],
    Conciliados: run.matched,
    Excluidos: run.excluded,
    Cambios: run.changed,
  })));
}

main().catch(() => {
  console.error("No se pudo consultar la bitácora. Revisa la conexión de ingesta y las migraciones.");
  process.exitCode = 1;
});
