"use client";

import Link from "next/link";
import { territoryKinds, populationStartYear } from "@/config/map";
import { formatColombianNumber } from "@/config/project";
import { transportModes, type TransportMode, type TransportSnapshot } from "@/config/transport";
import { buildTerritoryFacts, type TerritoryFeature } from "@/services/territory-facts";

const modes = Object.keys(transportModes) as TransportMode[];

export function TerritorySummary({ feature, year, onYearChange, transport }: {
  feature: TerritoryFeature;
  year: number;
  onYearChange: (year: number) => void;
  transport: TransportSnapshot;
}) {
  const { properties } = feature;
  const facts = buildTerritoryFacts(feature, year, transport);
  const population = facts.population;
  const previous = population?.previousYear;
  const change = population && previous ? population.projected - previous.projected : undefined;
  return (
    <section aria-label="Ficha territorial" className="rounded-xl bg-emerald-50 p-3 text-sm">
      <h2 className="font-semibold">{properties.name}</h2>
      <p className="mt-1">{territoryKinds[properties.kind]} · {properties.code}</p>
      {properties.updatedAt && (
        <p className="mt-1">Datos del {new Intl.DateTimeFormat("es-CO", { dateStyle: "medium", timeZone: "UTC" }).format(new Date(properties.updatedAt))}</p>
      )}
      <div className="mt-3 border-t border-emerald-200 pt-3">
        <h3 className="font-semibold">Población</h3>
        {properties.projections && (
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <label htmlFor="territory-projection-year" className="text-sm font-medium">Año de proyección</label>
            <select id="territory-projection-year" className="rounded border border-emerald-300 bg-white px-2 py-1"
              value={year} onChange={(event) => onYearChange(Number(event.target.value))}>
              {properties.projections.map((_, index) => populationStartYear + index).map((option) => (
                <option value={option} key={option}>{option}</option>
              ))}
            </select>
          </div>
        )}
        {population ? (
          <>
            <p className="mt-2"><strong>{formatColombianNumber(population.projected)}</strong> habitantes proyectados.</p>
            {change !== undefined && previous && (
              <p className="mt-1 text-xs text-stone-700">
                {change === 0 ? "La proyección coincide con la de " + previous.year + "."
                  : formatColombianNumber(Math.abs(change)) + " habitantes proyectados " + (change > 0 ? "más" : "menos") + " que en " + previous.year + "."}
              </p>
            )}
            <p className="mt-1 text-xs text-stone-600">Serie DANE–Medellín con base en el contrato de 2020. Límites simplificados para el mapa.</p>
          </>
        ) : <p className="mt-1 text-stone-700">Sin proyección disponible para esta zona y año.</p>}
      </div>

      <div className="mt-3 border-t border-emerald-200 pt-3">
        <h3 className="font-semibold">Transporte dentro de la zona</h3>
        {facts.transport.total > 0 ? (
          <ul className="mt-1 flex flex-wrap gap-x-3 gap-y-1" aria-label="Puntos por modo">
            {modes.filter((mode) => facts.transport.byMode[mode] > 0).map((mode) => (
              <li key={mode}>{transportModes[mode].label} · <strong>{formatColombianNumber(facts.transport.byMode[mode])}</strong></li>
            ))}
          </ul>
        ) : <p className="mt-1 text-stone-700">La capa consultada no registra paradas dentro del límite.</p>}
        <p className="mt-1 text-xs leading-relaxed text-stone-600">
          Puntos de <a className="underline" href={facts.transport.source.url}>OpenStreetMap</a>{" "}
          dentro del límite del mapa, con corte {facts.transport.source.timestamp.slice(0, 10)}.
        </p>
      </div>

      <p className="mt-3 border-t border-emerald-200 pt-3 text-xs text-stone-700">
        La serie disponible de seguridad abarca toda la ciudad.{" "}
        <Link className="underline" href="/seguridad">Consultar cifras municipales</Link>.
      </p>
      <p className="mt-2 flex flex-wrap gap-x-3 text-xs">
        <a className="underline" href={properties.sourceUrl}>{properties.sourceName}</a>
        <a className="underline" href={properties.licenseUrl}>Licencia de datos</a>
      </p>
    </section>
  );
}
