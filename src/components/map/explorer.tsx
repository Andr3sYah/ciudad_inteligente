"use client";

import dynamic from "next/dynamic";
import { useEffect, useMemo, useState } from "react";
import { matchesTerritory, resolvePopulationYear, territoryKinds, type TerritoryCollection, type TerritoryKind } from "@/config/map";

import transportData from "../../../public/datos/transport-osm.json";
import type { MapPoint, TransportMode, TransportSnapshot, TransportStop } from "@/config/transport";
import { TerritorySummary } from "./territory-summary";
import { TransportControls } from "./transport-controls";

const transport = transportData as TransportSnapshot;

const BaseMap = dynamic(() => import("./base-map"), {
  ssr: false,
  loading: () => <p className="p-5 text-sm text-stone-700">Cargando mapa…</p>,
});

const empty: TerritoryCollection = { type: "FeatureCollection", features: [] };
const kinds = Object.keys(territoryKinds) as TerritoryKind[];

type TerritoryFeature = TerritoryCollection["features"][number];
const zoneKey = ({ properties }: TerritoryFeature) => properties.kind + ":" + properties.code;

function updateMapUrl(changes: Record<string, string | null>) {
  const url = new URL(window.location.href);
  for (const [key, value] of Object.entries(changes)) {
    if (value === null) url.searchParams.delete(key);
    else url.searchParams.set(key, value);
  }
  window.history.replaceState(window.history.state, "", url);
}

export default function Explorer() {
  const [data, setData] = useState<TerritoryCollection>(empty);
  const [status, setStatus] = useState<"loading" | "ready" | "unavailable">("loading");
  const [query, setQuery] = useState("");
  const [share, setShare] = useState<{ url: string; copied: boolean }>();
  const [showTransport, setShowTransport] = useState(false);
  const [transportMode, setTransportMode] = useState<TransportMode>("metro");
  const [selectedStop, setSelectedStop] = useState<TransportStop>();
  const [proximityPoint, setProximityPoint] = useState<MapPoint>();
  const [pickingPoint, setPickingPoint] = useState(false);
  function pickPoint(point: MapPoint) {
    setProximityPoint(point);
    setPickingPoint(false);
    setSelectedStop(undefined);
  }
  const stops = showTransport ? transport.stops.filter((stop) => stop.mode === transportMode) : [];
  const [projectionYear, setProjectionYear] = useState(() => resolvePopulationYear(undefined));
  const [kind, setKind] = useState<TerritoryKind>("comuna");
  const [selected, setSelected] = useState<TerritoryCollection["features"][number]>();
  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/territories", { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error("Cartografía no disponible");
        return response.json() as Promise<TerritoryCollection>;
      })
      .then((collection) => {
        if (controller.signal.aborted) return;
        const params = new URL(window.location.href).searchParams;
        const key = params.get("zona");
        const linkedZone = collection.features.find((feature) => zoneKey(feature) === key);
        const linkedKind = kinds.find((value) => value === params.get("tipo"));
        setData(collection);
        setProjectionYear(resolvePopulationYear(params.get("anio")));
        setKind(linkedZone?.properties.kind ?? linkedKind ?? "comuna");
        setQuery(params.get("buscar") ?? "");
        setSelected(linkedZone);
        setStatus("ready");
      })
      .catch(() => { if (!controller.signal.aborted) setStatus("unavailable"); });
    return () => controller.abort();
  }, []);

  const visible = useMemo<TerritoryCollection>(() => ({
    ...data,
    features: data.features
      .filter(({ properties }) => properties.kind === kind && matchesTerritory(properties, query))
      .toSorted((a, b) => a.properties.name.localeCompare(b.properties.name, "es-CO")),
  }), [data, kind, query]);
  const current = selected && visible.features.includes(selected) ? selected : undefined;

  function selectZone(feature: TerritoryFeature) {
    setShare(undefined);
    setSelected(feature);
    setSelectedStop(undefined);
    updateMapUrl({ zona: zoneKey(feature) });
  }

  function changeProjectionYear(year: number) {
    setShare(undefined);
    setProjectionYear(year);
    updateMapUrl({ anio: String(year) });
  }

  function changeQuery(value: string) {
    setShare(undefined);
    setQuery(value);
    updateMapUrl({ buscar: value.trim() || null });
  }

  function changeKind(value: TerritoryKind) {
    setShare(undefined);
    setKind(value);
    setSelected(undefined);
    updateMapUrl({ tipo: value === "comuna" ? null : value, zona: null });
  }

  async function copyMapLink() {
    const url = window.location.href;
    try {
      await navigator.clipboard.writeText(url);
      setShare({ url, copied: true });
    } catch {
      setShare({ url, copied: false });
    }
  }

  return (
    <div className="grid gap-4 lg:grid-cols-[20rem_minmax(0,1fr)]">
      <section aria-label="Explorar territorios" className="flex min-w-0 flex-col gap-4 rounded-2xl border border-stone-200 bg-white p-4">
        <div>
          <label htmlFor="territory-name" className="text-sm font-semibold">Buscar territorio</label>
          <input
            id="territory-name"
            value={query}
            onChange={(event) => changeQuery(event.target.value)}
            className="mt-2 w-full rounded-lg border border-stone-300 px-3 py-2 text-sm focus-visible:outline-2 focus-visible:outline-emerald-700"
            placeholder="Nombre o código"
          />
        </div>
        <div role="group" aria-label="Tipo de territorio" className="flex flex-wrap gap-1.5">
          {kinds.map((value) => (
            <button type="button" key={value} aria-pressed={kind === value} onClick={() => changeKind(value)}
              className="rounded-full border border-stone-300 px-3 py-1.5 text-xs aria-pressed:border-emerald-800 aria-pressed:bg-emerald-800 aria-pressed:text-white">
              {territoryKinds[value]}
            </button>
          ))}
        </div>
        <p role="status" className="text-sm text-stone-600">
          {status === "loading" ? "Buscando cartografía…" :
            status === "unavailable" ? "La cartografía territorial no está disponible en este momento." :
            data.features.length === 0 ? "Todavía no hay límites territoriales publicados." :
            visible.features.length === 0 ? (query.trim() ? "No hay territorios que coincidan con la búsqueda." : "No hay límites publicados para este tipo de territorio.") :
            visible.features.length === 1 ? "1 territorio" : new Intl.NumberFormat("es-CO").format(visible.features.length) + " territorios"}
        </p>
        {current && <TerritorySummary feature={current} year={projectionYear} onYearChange={changeProjectionYear} transport={transport} />}
        <div>
          <button type="button" onClick={copyMapLink} disabled={status !== "ready"}
            className="rounded-lg border border-emerald-800 px-3 py-2 text-sm font-medium text-emerald-900 disabled:opacity-50">
            Copiar enlace del mapa
          </button>
          {share && (share.copied ? (
            <p role="status" className="mt-1 text-xs text-stone-700">Enlace copiado.</p>
          ) : (
            <label className="mt-2 block text-xs text-stone-700">
              Selecciona y copia este enlace.
              <input readOnly value={share.url} onFocus={(event) => event.target.select()}
                className="mt-1 w-full rounded border border-stone-300 px-2 py-1" />
            </label>
          ))}
        </div>
        {visible.features.length > 0 && (
          <ul className="max-h-48 overflow-y-auto lg:max-h-64">
            {visible.features.map((feature) => (
              <li key={feature.properties.code}>
                <button type="button" aria-pressed={current === feature} onClick={() => selectZone(feature)}
                  className="w-full rounded px-2 py-2 text-left text-sm hover:bg-stone-100 aria-pressed:bg-emerald-50">
                  {feature.properties.name}
                </button>
              </li>
            ))}
          </ul>
        )}
        <TransportControls enabled={showTransport}
          toggle={(enabled) => {
            setShowTransport(enabled);
            setSelectedStop(undefined);
            if (!enabled) { setPickingPoint(false); setProximityPoint(undefined); }
          }}
          mode={transportMode} chooseMode={(mode) => { setTransportMode(mode); setSelectedStop(undefined); }}
          selected={selectedStop} select={setSelectedStop} snapshot={transport}
          proximityPoint={proximityPoint} pickingPoint={pickingPoint} startPicking={() => setPickingPoint(true)}
          clearPoint={() => { setProximityPoint(undefined); setPickingPoint(false); }} />
      </section>
      <section aria-label="Mapa interactivo de Medellín" className="isolate h-[55vh] min-h-96 overflow-hidden rounded-2xl border border-stone-200 bg-stone-200 lg:h-[66vh]">
        <BaseMap data={visible} selected={current} select={selectZone}
          stops={stops} selectedStop={selectedStop} selectStop={setSelectedStop}
          proximityPoint={proximityPoint} pickingPoint={pickingPoint} pickPoint={pickPoint} />
      </section>
    </div>
  );
}
