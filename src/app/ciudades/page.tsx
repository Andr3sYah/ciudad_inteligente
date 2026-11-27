import Link from "next/link";
import { cities } from "@/config/cities";

export const metadata = { title: "Ciudades de Colombia" };

export default function CitiesPage() {
  return (
    <main className="mx-auto max-w-4xl px-5 py-8 sm:px-9">
      <Link href="/" className="text-sm font-semibold text-emerald-950 underline underline-offset-4">Inicio</Link>
      <h1 className="mt-4 font-editorial text-4xl tracking-tight text-emerald-950 sm:text-5xl">Ciudades de Colombia</h1>
      <ul className="mt-6 divide-y divide-stone-200 border-y border-stone-200">
        {cities.map(({ slug, name, department }) => (
          <li key={slug}>
            <Link href={slug === "medellin" ? "/" : `/ciudades/${slug}`} className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 py-4 text-emerald-950 hover:underline">
              <span className="font-semibold">{name}</span>
              <span className="text-sm text-stone-700">{department} · {slug === "medellin" ? "Mapa y fichas de zona" : "Mapa y datos abiertos"}</span>
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
}
