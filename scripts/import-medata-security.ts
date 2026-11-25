import { writeFile } from "node:fs/promises";
import { securitySource } from "../src/config/security";
import { parseAnnualSecurity } from "../src/services/sources/medata-security";

async function main() {
  const response = await fetch(securitySource.csv, {
    redirect: "error",
    signal: AbortSignal.timeout(15_000),
  });
  if (!response.ok || !response.body) throw new Error("MEData respondió HTTP " + response.status);

  const reader = response.body.getReader();
  const decoder = new TextDecoder("utf-8", { fatal: true });
  let csv = "";
  let bytes = 0;
  try {
    for (let chunk = await reader.read(); !chunk.done; chunk = await reader.read()) {
      bytes += chunk.value.length;
      if (bytes > 128 * 1024) throw new Error("El CSV supera el tamaño esperado");
      csv += decoder.decode(chunk.value, { stream: true });
    }
    csv += decoder.decode();
  } catch (error) {
    await reader.cancel().catch(() => {});
    throw error;
  } finally {
    reader.releaseLock();
  }

  const observations = parseAnnualSecurity(csv);
  await writeFile("src/data/security-annual.json", JSON.stringify(observations, null, 2) + "\n");
  console.log("Registros anuales validados:", observations.length);
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : "No se pudo importar el consolidado.");
  process.exitCode = 1;
});
