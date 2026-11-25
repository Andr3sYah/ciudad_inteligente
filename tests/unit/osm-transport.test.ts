import { expect, it } from "vitest";
import { parseTransportSnapshot } from "../../src/services/sources/osm-transport";

const osm3s = { timestamp_osm_base: "2026-11-25T19:26:05Z" };
const center = { lon: -75.57, lat: 6.25 };
const station = { name: "Popular", railway: "station", station: "subway" };

const elements = [
  { type: "way", id: 1, center, tags: station },
  { type: "node", id: 2, ...center, tags: station },
  { type: "way", id: 3, center, tags: { name: "Popular", aerialway: "station", network: "Metrocable" } },
  { type: "node", id: 4, ...center, tags: { name: "San José", railway: "tram_stop" } },
  { type: "node", id: 5, ...center, tags: { name: "Teleférico turístico", aerialway: "station" } },
];

it("concilia duplicados cercanos sin juntar paradas de modos diferentes", () => {
  const { stops } = parseTransportSnapshot({ osm3s, elements });
  expect(stops.map(({ id, mode }) => [id, mode])).toEqual([
    ["way/1", "metro"], ["way/3", "cable"], ["node/4", "tram"],
  ]);
});

it("rechaza respuestas parciales de Overpass", () => {
  expect(() => parseTransportSnapshot({ osm3s, elements, remark: "timeout" })).toThrow();
});
