import { writeFile } from "node:fs/promises";
import { medellinBounds } from "../src/config/map";
import { parseTransportSnapshot } from "../src/services/sources/osm-transport";

import { downloadOverpass } from "../src/services/sources/overpass";

async function main() {
  const { south, west, north, east } = medellinBounds;
  const bbox = [south, west, north, east].join(",");
  const query = '[out:json][timeout:12];(nwr["railway"~"^(station|halt|tram_stop)$"]["name"](' +
    bbox + ');nwr["aerialway"="station"]["name"](' + bbox + '););out center 200;';
  const snapshot = parseTransportSnapshot(await downloadOverpass(query));
  await writeFile("public/datos/transport-osm.json", JSON.stringify(snapshot, null, 2) + "\n");
  console.log(snapshot.stops.length + " paradas o estaciones de referencia verificadas.");
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : "No se pudo importar la capa de transporte");
  process.exitCode = 1;
});
