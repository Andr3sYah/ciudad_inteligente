"use client";

import { TileLayer } from "react-leaflet";

export function OpenStreetMapTiles() {
  return (
    <TileLayer
      attribution={'© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'}
      url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
      maxZoom={19}
    />
  );
}
