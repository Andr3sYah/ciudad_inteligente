import distance from "@turf/distance";
import { z } from "zod";
import type { AmenityKind, AmenityPoint, AmenitySnapshot } from "../../config/amenities";
import { medellinBounds } from "../../config/map";
import { transportSource } from "../../config/transport";

export const amenityQueryLimit = 800;

const coordinates = z.object({
  lat: z.number().min(-90).max(90),
  lon: z.number().min(-180).max(180),
});
const tags = z.object({
  name: z.string().trim().min(1).max(200),
  amenity: z.string().optional(),
  leisure: z.string().optional(),
});
const response = z.object({
  osm3s: z.object({ timestamp_osm_base: z.iso.datetime() }),
  remark: z.never().optional(),
  elements: z.array(z.object({
    type: z.enum(["node", "way", "relation"]),
    id: z.number().int().positive(),
    lat: z.number().optional(),
    lon: z.number().optional(),
    center: coordinates.optional(),
    tags,
  })).min(1).max(amenityQueryLimit - 1),
});

function classify(tag: z.infer<typeof tags>): AmenityKind | undefined {
  if (tag.amenity === "library") return tag.amenity;
  if (tag.leisure === "park") return "park";
}

const normalizedName = (value: string) => value.toLowerCase().normalize("NFD").replace(/\p{Diacritic}/gu, "");

export function parseAmenitySnapshot(payload: unknown): AmenitySnapshot {
  const { osm3s, elements } = response.parse(payload);
  const priority = { relation: 0, way: 1, node: 2 };
  const points: AmenityPoint[] = [];
  for (const element of elements.toSorted((a, b) => priority[a.type] - priority[b.type] || a.id - b.id)) {
    const kind = classify(element.tags);
    if (!kind) continue;
    const { lat, lon } = coordinates.parse(element.type === "node" ? element : element.center);
    if (lat < medellinBounds.south || lat > medellinBounds.north ||
        lon < medellinBounds.west || lon > medellinBounds.east) continue;
    const name = element.tags.name;
    const duplicate = points.some((item) => item.kind === kind &&
      normalizedName(item.name) === normalizedName(name) &&
      distance([item.lon, item.lat], [lon, lat], { units: "meters" }) <= 100);
    if (!duplicate) {
      points.push({ id: element.type + "/" + element.id, name, kind, lat, lon,
        osmUrl: "https://www.openstreetmap.org/" + element.type + "/" + element.id });
    }
  }

  if (new Set(points.map((point) => point.kind)).size !== 2) {
    throw new Error("La descarga no cubre las dos categorías esperadas");
  }
  return {
    sourceTimestamp: osm3s.timestamp_osm_base,
    license: transportSource.license,
    points: points.sort((a, b) => a.name.localeCompare(b.name, "es-CO") || a.id.localeCompare(b.id)),
  };
}
