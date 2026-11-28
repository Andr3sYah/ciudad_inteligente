"use client";

import Link from "next/link";
import { useState } from "react";
import { cities } from "@/config/cities";

const departments = [...new Set(cities.map(({ department }) => department))]
  .sort((a, b) => a.localeCompare(b, "es-CO"));

function normalize(text: string) {
  return text.trim().toLowerCase().normalize("NFD").replace(/\p{M}/gu, "");
}

export function CityDirectory() {
  const [search, setSearch] = useState("");
  const query = normalize(search);
  const matches = cities.filter(({ name, department }) =>
    normalize(name).includes(query) || normalize(department).includes(query)
  );

  return (
    <div className="mt-6 space-y-6">
      <label className="block max-w-md text-sm font-semibold text-emerald-950">
        Buscar ciudad o departamento
        <input
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          className="mt-2 block w-full rounded-lg border border-stone-400 bg-white px-3 py-2 text-base"
        />
      </label>
      <p role="status" className="text-sm text-stone-700">
        {matches.length === 0 ? "No encontramos ciudades para esa búsqueda." :
          matches.length === 1 ? "1 ciudad" : `${matches.length} ciudades`}
      </p>
      {departments.map((department) => {
        const localCities = matches.filter((city) => city.department === department);
        if (localCities.length === 0) return null;

        return (
          <section key={department} aria-label={department}>
            <h2 className="font-editorial text-2xl text-emerald-950">{department}</h2>
            <ul className="mt-2 divide-y divide-stone-200 border-y border-stone-200">
              {localCities.map(({ slug, name }) => (
                <li key={slug}>
                  <Link href={slug === "medellin" ? "/" : `/ciudades/${slug}`} prefetch={false} className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 py-3 text-emerald-950 hover:underline">
                    <span className="font-semibold">{name}</span>
                    <span className="text-sm text-stone-700">{slug === "medellin" ? "Fichas de zona" : slug === "bogota" ? "Ruido por punto" : slug === "envigado" || slug === "itagui" ? "Calidad del aire" : "Mapa y fuentes locales"}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
