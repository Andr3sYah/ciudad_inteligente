"use client";

import { useState } from "react";
import { matchesTerritory } from "@/config/map";
import { noiseReportUrl } from "@/config/noise";
import noise from "@/data/medellin-noise-2022.json";

const level = new Intl.NumberFormat("es-CO", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const ordered = [...noise].sort((a, b) => a.name.localeCompare(b.name, "es-CO"));
const repeatedNames = new Set(ordered.filter((row, index) => row.name === ordered[index - 1]?.name).map(({ name }) => name));

export function NoiseDirectory() {
  const [query, setQuery] = useState("");
  const rows = ordered.filter(({ name }) => matchesTerritory({ name, code: "" }, query));

  return (
    <section aria-label="Indicadores por barrio" className="mt-6 rounded-2xl border border-stone-200 bg-white p-4 sm:p-6">
      <label htmlFor="noise-neighborhood" className="block text-sm font-semibold text-emerald-950">Buscar barrio</label>
      <input id="noise-neighborhood" type="search" value={query} onChange={(event) => setQuery(event.target.value)}
        placeholder="Ej. Carlos E. Restrepo" className="mt-2 w-full max-w-md rounded-lg border border-stone-300 px-3 py-2 text-base" />
      <p role="status" className="mt-2 text-sm text-stone-600">
        {rows.length === 0 ? "No hay coincidencias en el estudio." : rows.length === 1 ? "1 registro" : rows.length + " registros"}
      </p>
      {rows.length > 0 && (
        <div className="mt-3 max-h-[29rem] overflow-auto">
          <table className="w-full text-sm">
            <caption className="sr-only">Indicadores de ruido de día y noche por barrio</caption>
            <thead className="sticky top-0 bg-white text-emerald-950">
              <tr>
                <th scope="col" className="py-2 text-left">Barrio</th>
                <th scope="col" className="px-2 py-2 text-right">Día <span className="block text-xs font-normal">dB(A)</span></th>
                <th scope="col" className="px-2 py-2 text-right">Noche <span className="block text-xs font-normal">dB(A)</span></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {rows.map(({ name, day, night, page }) => (
                <tr key={name + ":" + page}>
                  <th scope="row" className="py-2 text-left font-medium">
                    <a className="underline decoration-stone-300 underline-offset-2" href={noiseReportUrl + "#page=" + page}>
                      {name}{repeatedNames.has(name) && <span className="ml-1 text-xs text-stone-600">· PDF pág. {page}</span>}
                    </a>
                  </th>
                  <td className="px-2 py-2 text-right tabular-nums">{day > 0 ? level.format(day) : "Sin dato"}</td>
                  <td className="px-2 py-2 text-right tabular-nums">{night > 0 ? level.format(night) : "Sin dato"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
