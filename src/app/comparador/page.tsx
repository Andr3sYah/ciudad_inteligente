import Link from "next/link";
import { populationMetadata, sourceLicense, populationStartYear, populationEndYear } from "@/config/map";
import { populationReference } from "@/data/population";
import { PopulationComparison, type PopulationOption } from "./population-comparison";

export const metadata = { title: "Comparar población en Medellín" };

export default async function ComparisonPage({ searchParams }: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const options: PopulationOption[] = populationReference.features.flatMap(({ properties }) => {
    const { code, name, kind, projections } = properties;
    return projections && (kind === "comuna" || kind === "corregimiento")
      ? [{ code, name, kind, projections }] : [];
  });

  const query = await searchParams;
  const firstCode = options.find(({ code }) => code === query.zona1)?.code ?? options[0]?.code ?? "";
  const eligible = options.filter(({ code }) => code !== firstCode);
  const secondCode = eligible.find(({ code }) => code === query.zona2)?.code ?? eligible[0]?.code ?? "";
  const requestedYear = typeof query.anio === "string" && /^\d{4}$/.test(query.anio) ? Number(query.anio) : 0;
  const currentYear = Math.min(populationEndYear, Math.max(populationStartYear, new Date().getUTCFullYear()));
  const year = requestedYear >= populationStartYear && requestedYear <= populationEndYear ? requestedYear : currentYear;

  return (
    <main className="mx-auto max-w-4xl px-4 py-8 sm:px-7">
      <nav aria-label="Navegación" className="flex gap-4 text-sm font-medium text-emerald-900">
        <Link href="/" className="underline underline-offset-4">Inicio</Link>
        <Link href="/mapa" className="underline underline-offset-4">Mapa</Link>
      </nav>
      <h1 className="mb-2 mt-4 text-3xl font-semibold tracking-tight sm:text-4xl">Comparar población</h1>
      <p className="mb-6 max-w-prose text-sm text-stone-700">
        Elige dos comunas o corregimientos de Medellín y un año de la serie DANE–Medellín de 2020.
      </p>
      <PopulationComparison options={options} key={firstCode + ":" + secondCode + ":" + year}
        initialSelection={{ firstCode, secondCode, year }} />
      <p className="mt-5 flex flex-wrap gap-x-4 gap-y-2 text-sm text-stone-700">
        <a className="underline underline-offset-4" href={populationMetadata}>Fuente oficial de las proyecciones</a>
        <a className="underline underline-offset-4" href={sourceLicense}>Licencia CC BY-SA 4.0</a>
      </p>
    </main>
  );
}
