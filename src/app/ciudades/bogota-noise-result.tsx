"use client";

import { useEffect, useState } from "react";
import type { MapPoint } from "@/config/transport";

const source = "https://datosabiertos.bogota.gov.co/dataset/mapa-estrategico-de-ruido-";
type Band = { status: "available"; label: string } | { status: "outside" | "unavailable" };
type Readings = { day: Band; night: Band };

export function BogotaNoiseResult({ point }: { point: MapPoint }) {
  const { lat, lon } = point;
  const [readings, setReadings] = useState<Readings | null>();

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/ruido/bogota?" + new URLSearchParams({ lat: lat.toFixed(6), lon: lon.toFixed(6) }), { signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) throw Error("Consulta de ruido no disponible");
        setReadings(await response.json());
      })
      .catch(() => { if (!controller.signal.aborted) setReadings(null); });
    return () => controller.abort();
  }, [lat, lon]);

  return (
    <section aria-label="Ruido en el punto elegido" className="mt-4 rounded-xl border border-stone-200 bg-white p-4">
      <h2 className="font-semibold text-emerald-950">Ruido en el punto elegido</h2>
      <p className="mt-1 text-sm text-stone-700">Mapas estratégicos de jornada ordinaria. Estimación ambiental exterior, ciclo 2018–2021.</p>
      {readings === undefined && <p role="status" className="mt-2 text-sm">Consultando las capas oficiales…</p>}
      {readings === null && <p role="status" className="mt-2 text-sm">No se pudo consultar el ruido en este punto.</p>}
      {readings && (
        <dl className="mt-2 grid gap-3 text-sm sm:grid-cols-2" aria-live="polite">
          {([{ title: "Día", band: readings.day, period: "diurno" }, { title: "Noche", band: readings.night, period: "nocturno" }]).map(({ title, band, period }) => (
            <div key={period} className="rounded-lg border border-stone-200 p-3">
              <dt className="text-stone-700">{title}</dt>
              <dd className="font-semibold tabular-nums">{band.status === "available" ? band.label + " dB(A)" : band.status === "outside" ? "Fuera de cobertura" : "Lectura no disponible"}</dd>
              <dd><a className="text-xs underline underline-offset-2" href={source + period + "-jornada-ordinario-db-a"}>Fuente {period === "diurno" ? "diurna" : "nocturna"}</a></dd>
            </div>
          ))}
        </dl>
      )}
    </section>
  );
}
