"use client";

import { useState } from "react";
import { noiseReportUrl } from "@/config/noise";
import noise from "@/data/medellin-noise-2022.json";

// Nombres de la tabla 7 correspondientes a los 17 barrios del perfil oficial de la Comuna 9.
const neighborhoodNames = [
  "Buenos Aires", "Alejandro Echavarria", "Asomadera No 1", "Asomadera No 2", "Asomadera No 3",
  "Barrios de Jesus", "Bombona No 2", "Caicedo", "Cataluña", "El Salvador", "Gerona", "Juan Pablo II",
  "La Milagrosa", "Loreto", "Los Cerros El Vergel", "Miraflores", "Ocho de Marzo",
];
const readings = neighborhoodNames.flatMap((name) => {
  const matches = noise.filter((row) => row.name === name);
  return matches.length === 1 ? matches : [];
});
const level = new Intl.NumberFormat("es-CO", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export function NeighborhoodNoise() {
  const [selected, setSelected] = useState("Buenos Aires");
  const reading = readings.find(({ name }) => name === selected);

  return (
    <section aria-labelledby="neighborhood-noise-title" className="mt-3 border-t border-emerald-200 pt-3">
      <h3 id="neighborhood-noise-title" className="font-semibold">Ruido ambiental por barrio</h3>
      <label htmlFor="comuna9-noise-neighborhood" className="mt-2 block text-xs font-medium">Barrio de la Comuna 9</label>
      <select id="comuna9-noise-neighborhood" value={selected} onChange={(event) => setSelected(event.target.value)}
        className="mt-1 w-full rounded-lg border border-emerald-200 bg-white px-2 py-2 text-sm">
        {readings.map(({ name }) => <option key={name}>{name}</option>)}
      </select>
      {reading && (
        <dl className="mt-2 grid grid-cols-2 divide-x divide-emerald-200 rounded-lg bg-white py-2">
          <div className="px-3"><dt className="text-xs text-stone-600">Día</dt><dd className="font-semibold tabular-nums">{level.format(reading.day)} dB(A)</dd></div>
          <div className="px-3"><dt className="text-xs text-stone-600">Noche</dt><dd className="font-semibold tabular-nums">{level.format(reading.night)} dB(A)</dd></div>
        </dl>
      )}
      <p className="mt-2 text-xs leading-relaxed text-stone-700">
        Estimación por barrio de 2022. El nivel puede variar entre calles y viviendas.{" "}
        <a className="underline" href={noiseReportUrl + "#page=" + (reading?.page ?? 30)}>Informe del Área Metropolitana</a>.
      </p>
    </section>
  );
}
