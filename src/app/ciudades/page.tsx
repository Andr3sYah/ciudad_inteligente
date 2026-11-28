import Link from "next/link";
import { cities } from "@/config/cities";

export const metadata = { title: "Ciudades de Colombia" };
const departments = [...new Set(cities.map(({ department }) => department))]
  .sort((a, b) => a.localeCompare(b, "es-CO"));

export default function CitiesPage() {
  return (
    <main className="mx-auto max-w-4xl px-5 py-8 sm:px-9">
      <Link href="/" className="text-sm font-semibold text-emerald-950 underline underline-offset-4">Inicio</Link>
      <h1 className="mt-4 font-editorial text-4xl tracking-tight text-emerald-950 sm:text-5xl">Ciudades de Colombia</h1>
      <div className="mt-6 space-y-6">
        {departments.map((department) => (
          <section key={department} aria-label={department}>
            <h2 className="font-editorial text-2xl text-emerald-950">{department}</h2>
            <ul className="mt-2 divide-y divide-stone-200 border-y border-stone-200">
              {cities.filter((city) => city.department === department).map(({ slug, name }) => (
                <li key={slug}>
                  <Link href={slug === "medellin" ? "/" : `/ciudades/${slug}`} className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 py-3 text-emerald-950 hover:underline">
                    <span className="font-semibold">{name}</span>
                    <span className="text-sm text-stone-700">{slug === "medellin" ? "Fichas de zona" : slug === "bogota" ? "Ruido por punto" : slug === "envigado" || slug === "itagui" ? "Calidad del aire" : "Mapa y fuentes locales"}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </main>
  );
}
