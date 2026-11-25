"use client";

import { geoJSON, type LatLngBoundsExpression } from "leaflet";
import { useEffect } from "react";
import { GeoJSON, MapContainer, TileLayer, useMap } from "react-leaflet";
import { medellinBounds, type TerritoryCollection } from "@/config/map";

import type { TransportStop } from "@/config/transport";
import { TransportLayer } from "./transport-layer";

type Feature = TerritoryCollection["features"][number];
const bounds: LatLngBoundsExpression = [
  [medellinBounds.south, medellinBounds.west],
  [medellinBounds.north, medellinBounds.east],
];

function FocusTerritory({ selected }: { selected: Feature | undefined }) {
  const map = useMap();
  useEffect(() => {
    if (selected) map.fitBounds(geoJSON(selected).getBounds(), { padding: [30, 30], maxZoom: 16, animate: false });
  }, [map, selected]);
  return null;
}

export default function BaseMap({ data, selected, select, stops, selectedStop, selectStop }: {
  data: TerritoryCollection;
  selected: Feature | undefined;
  select: (feature: Feature) => void;
  stops: TransportStop[];
  selectedStop: TransportStop | undefined;
  selectStop: (stop: TransportStop) => void;
}) {
  return (
    <MapContainer bounds={bounds} minZoom={10} scrollWheelZoom={false} className="h-full w-full">
      <TileLayer
        attribution={'© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'}
        url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
        maxZoom={19}
      />
      <GeoJSON
        key={data.features.map(({ properties }) => properties.kind + ":" + properties.code).join(",")}
        data={data}
        style={(feature) => {
          const active = feature?.properties.code === selected?.properties.code &&
            feature?.properties.kind === selected?.properties.kind;
          return { color: active ? "#0f172a" : "#146c56", weight: active ? 3 : 2, fillOpacity: active ? 0.42 : 0.15 };
        }}
        eventHandlers={{ click: (event) => {
          const feature = event.propagatedFrom?.feature as Feature | undefined;
          if (feature) select(feature);
        } }}
      />
      <FocusTerritory selected={selected} />
      {stops.length > 0 && <TransportLayer stops={stops} selected={selectedStop} select={selectStop} />}
    </MapContainer>
  );
}
