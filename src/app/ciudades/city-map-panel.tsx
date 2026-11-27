"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import type { CityStation } from "./city-map";

const CityMap = dynamic(() => import("./city-map"), {
  ssr: false,
  loading: () => <p className="p-4 text-sm text-stone-700">Cargando mapa…</p>,
});

export function CityMapPanel({ name, center, stations }: { name: string; center: readonly [number, number]; stations?: CityStation[] }) {
  const [showStations, setShowStations] = useState(true);
  return (
    <div className="mt-6">
      {stations && (
        <label className="mb-3 flex w-fit items-center gap-2 text-sm font-semibold text-emerald-950">
          <input type="checkbox" checked={showStations} onChange={(event) => setShowStations(event.target.checked)} />
          Estaciones troncales de TransMilenio ({stations.length})
        </label>
      )}
      <section aria-label={`Mapa interactivo de ${name}`} className="isolate h-[55vh] min-h-80 overflow-hidden rounded-2xl border border-stone-200 bg-stone-200">
        <CityMap center={center} stations={showStations ? stations : undefined} />
      </section>
    </div>
  );
}
