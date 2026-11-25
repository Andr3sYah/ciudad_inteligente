"use client";

import { CircleMarker, Popup, useMap } from "react-leaflet";
import { useEffect } from "react";
import { transportModes, type TransportStop } from "@/config/transport";

export function TransportLayer({ stops, selected, select }: {
  stops: TransportStop[];
  selected: TransportStop | undefined;
  select: (stop: TransportStop) => void;
}) {
  const map = useMap();
  useEffect(() => {
    if (selected) map.setView([selected.lat, selected.lon], Math.max(map.getZoom(), 15), { animate: false });
  }, [map, selected]);

  return stops.map((stop) => (
    <CircleMarker
      key={stop.id}
      center={[stop.lat, stop.lon]}
      radius={selected?.id === stop.id ? 9 : 6}
      className="transport-stop"
      pathOptions={{ color: "#fff", weight: 2, fillColor: transportModes[stop.mode].color, fillOpacity: 0.95 }}
      eventHandlers={{ click: () => select(stop) }}
    >
      <Popup>
        <strong>{stop.name}</strong>
        <br />{transportModes[stop.mode].label}
        <br /><a href={stop.osmUrl}>Ver punto en OpenStreetMap</a>
      </Popup>
    </CircleMarker>
  ));
}
