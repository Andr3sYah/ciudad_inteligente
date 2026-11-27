"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import type { MapPoint } from "@/config/transport";
import { formatTransportDistance, nearestTransportStops } from "@/services/transport-proximity";
import type { CityStation } from "./city-map";

const CityMap = dynamic(() => import("./city-map"), {
  ssr: false,
  loading: () => <p className="p-4 text-sm text-stone-700">Cargando mapa…</p>,
});

export function CityMapPanel({ name, center, stations }: { name: string; center: readonly [number, number]; stations?: CityStation[] }) {
  const [showStations, setShowStations] = useState(true);
  const [picking, setPicking] = useState(false);
  const [point, setPoint] = useState<MapPoint>();
  const nearby = point && stations ? nearestTransportStops(point, stations) : [];

  function clearPoint() {
    setPoint(undefined);
    setPicking(false);
  }
  return (
    <div className="mt-6">
      {stations && (
        <div className="mb-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-emerald-950">
          <label className="flex items-center gap-2 font-semibold">
            <input type="checkbox" checked={showStations} onChange={(event) => {
              setShowStations(event.target.checked);
              if (!event.target.checked) clearPoint();
            }} />
            Estaciones troncales de TransMilenio ({stations.length})
          </label>
          {showStations && (
            <button type="button" onClick={() => setPicking(!picking)} className="rounded-lg border border-emerald-800 px-3 py-2 font-medium">
              {picking ? "Cancelar selección" : "Buscar estaciones cercanas"}
            </button>
          )}
          {point && <button type="button" onClick={clearPoint} className="underline underline-offset-4">Borrar punto</button>}
        </div>
      )}
      <section aria-label={`Mapa interactivo de ${name}`} className="isolate h-[55vh] min-h-80 overflow-hidden rounded-2xl border border-stone-200 bg-stone-200">
        <CityMap center={center} stations={showStations ? stations : undefined} point={point} picking={picking}
          onPick={(next) => { setPoint(next); setPicking(false); }} />
      </section>
      {nearby.length > 0 && (
        <section aria-labelledby="city-nearby-stations" className="mt-4 rounded-xl border border-stone-200 bg-white p-4">
          <h2 id="city-nearby-stations" className="font-semibold text-emerald-950">Estaciones más cercanas</h2>
          <p className="mt-1 text-sm text-stone-700">Distancias en línea recta desde el punto elegido.</p>
          <ol className="mt-2 divide-y divide-stone-200 text-sm">
            {nearby.map(({ stop, meters }) => (
              <li key={stop.id} className="flex items-baseline justify-between gap-3 py-2">
                <span><strong>{stop.name}</strong>{stop.address && <span className="block text-xs text-stone-600">{stop.address}</span>}</span>
                <span className="shrink-0 tabular-nums">{formatTransportDistance(meters)}</span>
              </li>
            ))}
          </ol>
        </section>
      )}
    </div>
  );
}
