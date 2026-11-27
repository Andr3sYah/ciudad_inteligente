"use client";

import dynamic from "next/dynamic";

const CityMap = dynamic(() => import("./city-map"), {
  ssr: false,
  loading: () => <p className="p-4 text-sm text-stone-700">Cargando mapa…</p>,
});

export function CityMapPanel({ name, center }: { name: string; center: readonly [number, number] }) {
  return (
    <section aria-label={`Mapa interactivo de ${name}`} className="isolate mt-6 h-[55vh] min-h-80 overflow-hidden rounded-2xl border border-stone-200 bg-stone-200">
      <CityMap center={center} />
    </section>
  );
}
