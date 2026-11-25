import { writeFile } from "node:fs/promises";
import { medellinBounds } from "../src/config/map";
import { parseTransportSnapshot } from "../src/services/sources/osm-transport";

async function main() {
  const { south, west, north, east } = medellinBounds;
  const bbox = [south, west, north, east].join(",");
  const query = '[out:json][timeout:12];(nwr["railway"~"^(station|halt|tram_stop)$"]["name"](' +
    bbox + ');nwr["aerialway"="station"]["name"](' + bbox + '););out center 200;';
  const endpoint = "https://maps.mail.ru/osm/tools/overpass/api/interpreter";
  const response = await fetch(endpoint + "?data=" + encodeURIComponent(query), {
    headers: { Accept: "application/json" },
    redirect: "error",
    signal: AbortSignal.timeout(20_000),
  });
  if (!response.ok || !response.body) throw new Error("Overpass respondió HTTP " + response.status);
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let text = "";
  let size = 0;
  try {
    for (let chunk = await reader.read(); !chunk.done; chunk = await reader.read()) {
      size += chunk.value.length;
      if (size > 256 * 1024) throw new Error("La respuesta supera el tamaño esperado");
      text += decoder.decode(chunk.value, { stream: true });
    }
    text += decoder.decode();
  } catch (error) {
    await reader.cancel().catch(() => {});
    throw error;
  } finally {
    reader.releaseLock();
  }

  const snapshot = parseTransportSnapshot(JSON.parse(text));
  await writeFile("public/datos/transport-osm.json", JSON.stringify(snapshot, null, 2) + "\n");
  console.log(snapshot.stops.length + " paradas o estaciones de referencia verificadas.");
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : "No se pudo importar la capa de transporte");
  process.exitCode = 1;
});
