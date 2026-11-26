import Link from "next/link";
import { populationReference } from "@/data/population";
import { projectName } from "../config/project";
import { ZoneDirectory } from "./zone-directory";

const groups = [
  { kind: "comuna", label: "Comunas" },
  { kind: "corregimiento", label: "Corregimientos" },
] as const;

const zoneGroups = groups.map(({ kind, label }) => ({
  kind,
  label,
  zones: populationReference.features.map(({ properties }) => properties)
    .filter((zone) => zone.kind === kind && zone.projections)
    .toSorted((a, b) => a.name.localeCompare(b.name, "es-CO"))
    .map(({ code, name }) => ({ code, name })),
}));

export default function Home() {
  return (
    <main className="mx-auto max-w-4xl px-6 py-16">
      <h1 className="text-4xl font-semibold tracking-tight">{projectName}</h1>
      <p className="mt-4 max-w-prose text-stone-700">
        Consulta proyecciones de población, transporte y espacios registrados en el mapa de Medellín.
      </p>
      <div className="mt-6 flex flex-wrap gap-3">
        <Link href="/mapa" className="inline-flex rounded-lg bg-emerald-800 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-900">
          Abrir mapa
        </Link>
        <Link href="/comparador" className="inline-flex rounded-lg border border-emerald-800 px-4 py-2.5 text-sm font-semibold text-emerald-900 hover:bg-emerald-50">
          Comparar población
        </Link>
        <Link href="/seguridad" className="inline-flex rounded-lg border border-emerald-800 px-4 py-2.5 text-sm font-semibold text-emerald-900 hover:bg-emerald-50">
          Cifras de seguridad
        </Link>
      </div>
      <section aria-labelledby="zones-heading" className="mt-10 border-t border-stone-200 pt-6">
        <h2 id="zones-heading" className="text-xl font-semibold tracking-tight">Abrir la ficha de una zona</h2>
        <p className="mt-2 text-sm text-stone-700">Elige una comuna o un corregimiento con datos de población disponibles.</p>
        <ZoneDirectory groups={zoneGroups} />
      </section>
    </main>
  );
}
