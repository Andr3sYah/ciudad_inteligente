import distance from "@turf/distance";
import { z } from "zod";
import { medellinBounds } from "../../config/map";
import { transportSource, type TransportMode, type TransportSnapshot, type TransportStop } from "../../config/transport";

const point = z.object({ lat: z.number().min(-90).max(90), lon: z.number().min(-180).max(180) });
const tags = z.object({
  name: z.string().trim().min(1).max(200),
  railway: z.string().optional(),
  aerialway: z.string().optional(),
  station: z.string().optional(),
  network: z.string().optional(),
});
const osmResponse = z.object({
  osm3s: z.object({ timestamp_osm_base: z.iso.datetime() }),
  remark: z.never().optional(),
  elements: z.array(z.object({
    type: z.enum(["node", "way", "relation"]),
    id: z.number().int().positive(),
    lat: z.number().optional(),
    lon: z.number().optional(),
    center: point.optional(),
    tags,
  })).min(1).max(200),
});

function classify(tag: z.infer<typeof tags>): TransportMode | undefined {
  if (tag.railway === "tram_stop") return "tram";
  if (tag.aerialway === "station") {
    return tag.network === "Metrocable" || tag.network === "Metro de Medellín" ? "cable" : undefined;
  }
  if (tag.railway === "station" || tag.railway === "halt") {
    if (tag.station === "subway" || tag.network === "Metro de Medellín") return "metro";
  }
}

function simplifyName(name: string) {
  return name.replace(/^Estación (?:del Metro(?: de la)?|Metrocable)\s+/i, "");
}

const normalizedName = (value: string) => value.toLowerCase().normalize("NFD").replace(/\p{Diacritic}/gu, "");

export function parseTransportSnapshot(payload: unknown): TransportSnapshot {
  const { osm3s, elements } = osmResponse.parse(payload);
  const priority = { relation: 0, way: 1, node: 2 };
  const stops: TransportStop[] = [];
  for (const element of elements.toSorted((a, b) => priority[a.type] - priority[b.type] || a.id - b.id)) {
    const mode = classify(element.tags);
    if (!mode) continue;
    const { lat, lon } = point.parse(element.type === "node" ? element : element.center);
    if (lat < medellinBounds.south || lat > medellinBounds.north ||
        lon < medellinBounds.west || lon > medellinBounds.east) continue;
    const name = simplifyName(element.tags.name);
    const duplicate = stops.some((existing) => existing.mode === mode &&
      normalizedName(existing.name) === normalizedName(name) &&
      distance([existing.lon, existing.lat], [lon, lat], { units: "meters" }) <= 250);
    if (duplicate) continue;

    stops.push({
      id: element.type + "/" + element.id,
      name,
      mode,
      lat,
      lon,
      osmUrl: "https://www.openstreetmap.org/" + element.type + "/" + element.id,
    });
  }
  if (new Set(stops.map((stop) => stop.mode)).size !== 3) {
    throw new Error("La descarga no contiene Metro, Metrocable y Tranvía");
  }
  return { sourceTimestamp: osm3s.timestamp_osm_base, license: transportSource.license, stops: stops.sort((a, b) => a.name.localeCompare(b.name, "es-CO") || a.id.localeCompare(b.id)) };
}
