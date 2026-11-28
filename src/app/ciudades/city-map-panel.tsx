"use client";

import dynamic from "next/dynamic";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import type { MapPoint } from "@/config/transport";
import { formatTransportDistance, nearestTransportStops } from "@/services/transport-proximity";
import type { CityStation } from "./city-map";
import { BogotaNoiseResult } from "./bogota-noise-result";

type MapQuery = "stations" | "noise";
type Selection = { point: MapPoint; query: MapQuery };

function readNoisePoint(params: URLSearchParams): MapPoint | undefined {
  const rawLat = params.get("ruidoLat");
  const rawLon = params.get("ruidoLon");
  if (!rawLat?.trim() || !rawLon?.trim()) return;
  const lat = Number(rawLat);
  const lon = Number(rawLon);
  if (Number.isFinite(lat) && Number.isFinite(lon) && Math.abs(lat) <= 85 && Math.abs(lon) <= 180) return { lat, lon };
}

const CityMap = dynamic(() => import("./city-map"), {
  ssr: false,
  loading: () => <p className="p-4 text-sm text-stone-700">Cargando mapa…</p>,
});

export function CityMapPanel({ name, center, stations, noiseEnabled }: { name: string; center: readonly [number, number]; stations?: CityStation[]; noiseEnabled: boolean }) {
  const params = useSearchParams();
  const linkedPoint = noiseEnabled ? readNoisePoint(params) : undefined;
  const [showStations, setShowStations] = useState(true);
  const [picking, setPicking] = useState<MapQuery>();
  const [localSelection, setSelection] = useState<Selection | null>();
  const selection = localSelection === undefined && linkedPoint ? { point: linkedPoint, query: "noise" as const } : localSelection;
  const nearby = selection?.query === "stations" && stations ? nearestTransportStops(selection.point, stations) : [];

  function clearPoint() {
    setSelection(null);
    setPicking(undefined);
    const url = new URL(window.location.href);
    for (const param of ["ruidoLat", "ruidoLon", "jornada"]) url.searchParams.delete(param);
    window.history.replaceState(null, "", url);
  }
  return (
    <div className="mt-6">
      {(stations || noiseEnabled) && (
        <div className="mb-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-emerald-950">
          {noiseEnabled && (
            <button type="button" onClick={() => setPicking(picking === "noise" ? undefined : "noise")}
              className="rounded-lg bg-emerald-950 px-3 py-2 font-medium text-white">
              {picking === "noise" ? "Cancelar consulta de ruido" : "Consultar ruido en un punto"}
            </button>
          )}
          {stations && <label className="flex items-center gap-2 font-semibold">
            <input type="checkbox" checked={showStations} onChange={(event) => {
              setShowStations(event.target.checked);
              if (!event.target.checked) {
                if (selection?.query === "stations") setSelection(null);
                if (picking === "stations") setPicking(undefined);
              }
            }} />
            Estaciones troncales de TransMilenio ({stations.length})
          </label>}
          {stations && showStations && (
            <button type="button" onClick={() => setPicking(picking === "stations" ? undefined : "stations")} className="rounded-lg border border-emerald-800 px-3 py-2 font-medium">
              {picking === "stations" ? "Cancelar selección" : "Buscar estaciones cercanas"}
            </button>
          )}
          {selection && <button type="button" onClick={clearPoint} className="underline underline-offset-4">Borrar punto</button>}
        </div>
      )}
      <section aria-label={`Mapa interactivo de ${name}`} className="isolate h-[55vh] min-h-80 overflow-hidden rounded-2xl border border-stone-200 bg-stone-200">
        <CityMap center={linkedPoint ? [linkedPoint.lat, linkedPoint.lon] : center} stations={showStations ? stations : undefined} point={selection?.point} picking={Boolean(picking)}
          onPick={(point) => { if (picking) setSelection({ point, query: picking }); setPicking(undefined); }} />
      </section>
      {selection?.query === "noise" && <BogotaNoiseResult key={selection.point.lat + ":" + selection.point.lon} point={selection.point}
        initialSchedule={localSelection === undefined && params.get("jornada") === "dominical" ? "dominical" : "ordinaria"} />}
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
