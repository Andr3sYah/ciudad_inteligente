"use client";

import { CircleMarker, MapContainer, Popup } from "react-leaflet";
import { OpenStreetMapTiles } from "@/components/map/open-street-map-tiles";

export type CityStation = { id: number; name: string; address: string; lat: number; lon: number; works: boolean };

export default function CityMap({ center, stations }: { center: readonly [number, number]; stations?: CityStation[] }) {
  return (
    <MapContainer center={[...center]} zoom={12} minZoom={9} scrollWheelZoom={false} className="h-full w-full">
      <OpenStreetMapTiles />
      {stations?.map(({ id, name, address, lat, lon, works }) => (
        <CircleMarker key={id} center={[lat, lon]} radius={5}
          pathOptions={{ className: "city-transit-stop", color: "#065f46", weight: 2, fillColor: "#fff", fillOpacity: 0.95 }}>
          <Popup>
            <strong>{name}</strong>
            {address && <div>{address}</div>}
            {works && <div>Operativa con obras según el registro.</div>}
          </Popup>
        </CircleMarker>
      ))}
    </MapContainer>
  );
}
