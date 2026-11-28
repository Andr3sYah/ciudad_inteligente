import Link from "next/link";
import { notFound } from "next/navigation";
import { additionalCities } from "@/config/cities";
import bogotaStations from "@/data/bogota-transmilenio.json";
import { CityMapPanel } from "../city-map-panel";

type CityPageProps = { params: Promise<{ ciudad: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return additionalCities.map(({ slug }) => ({ ciudad: slug }));
}

export async function generateMetadata({ params }: CityPageProps) {
  const { ciudad } = await params;
  const city = additionalCities.find(({ slug }) => slug === ciudad);
  return city ? { title: `Mapa de ${city.name}` } : {};
}

export default async function CityPage({ params }: CityPageProps) {
  const { ciudad } = await params;
  const city = additionalCities.find(({ slug }) => slug === ciudad);
  if (!city) notFound();

  return (
    <main className="mx-auto max-w-6xl px-5 py-8 sm:px-9">
      <Link href="/ciudades" className="text-sm font-semibold text-emerald-950 underline underline-offset-4">Ciudades de Colombia</Link>
      <h1 className="mt-4 font-editorial text-4xl tracking-tight text-emerald-950 sm:text-5xl">Mapa de {city.name}</h1>
      <CityMapPanel name={city.name} center={city.center} noiseEnabled={city.slug === "bogota"} stations={city.slug === "bogota" ? bogotaStations : undefined} />
      <section aria-labelledby="city-coverage" className="mt-5">
        <h2 id="city-coverage" className="font-editorial text-2xl text-emerald-950">Datos disponibles</h2>
        <p className="mt-2 text-sm text-stone-700">Consulta el mapa base y las fuentes de la ciudad. Las fichas con indicadores por zona están disponibles en Medellín.</p>
        <a href={city.dataUrl} className="mt-2 inline-block text-sm font-semibold text-emerald-950 underline underline-offset-4">Datos abiertos de {city.name}</a>
        {city.slug === "bogota" && (
          <p className="mt-2 text-sm text-stone-700">
            Estaciones existentes y operativas según el registro, incluidas las que tienen obras.{" "}
            <a className="underline underline-offset-4" href="https://datosabiertos.bogota.gov.co/dataset/estaciones-troncales-de-transmilenio1">Fuente de la capa · TransMilenio S.A.</a>{" "}
            (<a className="underline underline-offset-4" href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>). Fecha del dato en el catálogo: 2 de julio de 2026.
            Consulta el operador para confirmar cierres y horarios.
          </p>
        )}
      </section>
    </main>
  );
}
