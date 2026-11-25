export const transportSource = {
  copyright: "https://www.openstreetmap.org/copyright",
  license: "https://opendatacommons.org/licenses/odbl/1-0/",
};

export const transportModes = {
  metro: { label: "Metro", color: "#1d4ed8" },
  cable: { label: "Metrocable", color: "#7e22ce" },
  tram: { label: "Tranvía", color: "#b45309" },
};

export type TransportMode = keyof typeof transportModes;

export interface MapPoint {
  lat: number;
  lon: number;
}

export interface TransportStop extends MapPoint {
  id: string;
  name: string;
  mode: TransportMode;
  osmUrl: string;
}

export interface TransportSnapshot {
  sourceTimestamp: string;
  license: string;
  stops: TransportStop[];
}
