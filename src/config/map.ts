import type { FeatureCollection, Polygon, MultiPolygon } from "geojson";

export const medellinBounds = { west: -75.74, south: 6.12, east: -75.45, north: 6.41 };
export const territoryKinds = {
  barrio: "Barrio",
  comuna: "Comuna",
  corregimiento: "Corregimiento",
  vereda: "Vereda",
};
export type TerritoryKind = keyof typeof territoryKinds;
export interface MapTerritory {
  code: string;
  name: string;
  kind: TerritoryKind;
  sourceName: string;
  sourceUrl: string;
  licenseUrl: string;
  updatedAt: string | null;
}

export type TerritoryCollection = FeatureCollection<Polygon | MultiPolygon, MapTerritory>;
