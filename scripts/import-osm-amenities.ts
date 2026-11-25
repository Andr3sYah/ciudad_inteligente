import { writeFile } from "node:fs/promises";
import { medellinBounds } from "../src/config/map";
import { amenityQueryLimit, parseAmenitySnapshot } from "../src/services/sources/osm-amenities";
import { colombiaOverpass, downloadOverpass } from "../src/services/sources/overpass";

async function main() {
  const { south, west, north, east } = medellinBounds;
  const bbox = [south, west, north, east].join(",");
  const query = '[out:json][timeout:15];(nwr["amenity"="library"]["name"](' +
    bbox + ');nwr["leisure"="park"]["name"](' + bbox + '););out center ' + amenityQueryLimit + ';';
  const payload = await downloadOverpass(query, 1024 * 1024, colombiaOverpass);
  const snapshot = parseAmenitySnapshot(payload);
  await writeFile("public/datos/amenities-osm.json", JSON.stringify(snapshot, null, 2) + "\n");
  console.log(snapshot.points.length + " bibliotecas y parques de referencia validados.");
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : "Falló la descarga de servicios");
  process.exitCode = 1;
});
