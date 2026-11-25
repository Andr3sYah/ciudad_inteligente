import type { MapPoint } from "./transport";

export const amenityKinds = {
  library: { label: "Bibliotecas" },
  park: { label: "Parques" },
};

export type AmenityKind = keyof typeof amenityKinds;

export interface AmenityPoint extends MapPoint {
  id: string;
  name: string;
  kind: AmenityKind;
  osmUrl: string;
}

export interface AmenitySnapshot {
  sourceTimestamp: string;
  license: string;
  points: AmenityPoint[];
}
