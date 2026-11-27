"use client";

import { MapContainer } from "react-leaflet";
import { OpenStreetMapTiles } from "@/components/map/open-street-map-tiles";

export default function CityMap({ center }: { center: readonly [number, number] }) {
  return (
    <MapContainer center={[...center]} zoom={12} minZoom={9} scrollWheelZoom={false} className="h-full w-full">
      <OpenStreetMapTiles />
    </MapContainer>
  );
}
