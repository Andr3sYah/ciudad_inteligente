"use client";

import { transportModes, transportSource, type TransportMode, type TransportSnapshot, type TransportStop } from "@/config/transport";

export function TransportControls({ enabled, toggle, mode, chooseMode, selected, select, snapshot }: {
  enabled: boolean;
  toggle: (enabled: boolean) => void;
  mode: TransportMode;
  chooseMode: (mode: TransportMode) => void;
  selected: TransportStop | undefined;
  select: (stop: TransportStop) => void;
  snapshot: TransportSnapshot;
}) {
  const stops = snapshot.stops.filter((stop) => stop.mode === mode);
  return (
    <section aria-label="Transporte" className="border-t border-stone-200 pt-3">
      <label className="flex items-center gap-2 text-sm font-semibold">
        <input type="checkbox" checked={enabled} onChange={(event) => toggle(event.target.checked)}
          className="h-4 w-4 accent-emerald-800" />
        Mostrar transporte en el mapa
      </label>
      {enabled && (
        <div className="mt-3">
          <label htmlFor="transport-mode" className="text-sm font-medium">Tipo de transporte</label>
          <select id="transport-mode" value={mode} onChange={(event) => chooseMode(event.target.value as TransportMode)}
            className="mt-1 w-full rounded border border-stone-300 bg-white px-2 py-1.5 text-sm">
            {Object.entries(transportModes).map(([key, value]) => <option key={key} value={key}>{value.label}</option>)}
          </select>
          <ul className="mt-2 max-h-36 overflow-y-auto" aria-label="Estaciones y paradas">
            {stops.map((stop) => (
              <li key={stop.id}>
                <button type="button" aria-pressed={selected?.id === stop.id}
                  className="w-full rounded px-2 py-1.5 text-left text-sm hover:bg-stone-100 aria-pressed:bg-emerald-50"
                  onClick={() => select(stop)}>{stop.name}</button>
              </li>
            ))}
          </ul>
          {selected && (
            <p role="status" className="mt-2 text-sm text-stone-800">
              <a className="underline" href={selected.osmUrl}>{selected.name} en OpenStreetMap</a>
            </p>
          )}
          <p className="mt-2 text-xs leading-relaxed text-stone-600">
            Referencia comunitaria de Medellín y sus alrededores. Corte {snapshot.sourceTimestamp.slice(0, 10)}. Datos de{" "}
            <a className="underline" href={transportSource.copyright}>OpenStreetMap y sus colaboradores</a>,{" "}
            <a className="underline" href={transportSource.license}>licencia ODbL</a>.{" "}
            <a className="underline" href="/datos/transport-osm.json" download>Descargar datos</a>.
          </p>
        </div>
      )}
    </section>
  );
}
