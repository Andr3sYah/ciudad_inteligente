"use client";

import { useState } from "react";
import Link from "next/link";
import { urbanNoiseExposure } from "@/data/aburra-noise-2022";

const alphabeticalRows = Object.entries(urbanNoiseExposure);
type Order = "name" | "daytime" | "nighttime";

export function MunicipalNoiseTable({ profileSlugs }: { profileSlugs: readonly string[] }) {
  const [order, setOrder] = useState<Order>("name");
  const rows = order === "name" ? alphabeticalRows : [...alphabeticalRows].sort(([, a], [, b]) =>
    Number(b[order].replace(",", ".")) - Number(a[order].replace(",", "."))
  );

  return (
    <>
      <label className="mt-3 block text-sm font-medium text-emerald-950">
        Ordenar municipios
        <select
          value={order}
          onChange={(event) => setOrder(event.target.value as Order)}
          className="ml-2 rounded-md border border-stone-400 bg-white p-2"
        >
          <option value="name">Nombre</option>
          <option value="daytime">Mayor exposición de día</option>
          <option value="nighttime">Mayor exposición de noche</option>
        </select>
      </label>
      <table className="mt-3 w-full max-w-2xl text-sm text-stone-800">
        <caption className="pb-2 text-left font-semibold">Población urbana expuesta · 2022</caption>
        <thead className="border-b border-stone-300">
          <tr>
            <th scope="col" className="py-2 text-left">Municipio</th>
            <th scope="col" className="py-2 text-right">Día<br />Más de 65 dB(A)</th>
            <th scope="col" className="py-2 text-right">Noche<br />Más de 55 dB(A)</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-stone-200">
          {rows.map(([slug, { name, daytime, nighttime }]) => (
            <tr key={slug}>
              <th scope="row" className="py-2 text-left font-medium">
                {profileSlugs.includes(slug) ? (
                  <Link href={`/ciudades/${slug}#local-noise`} prefetch={false} className="underline underline-offset-4">{name}</Link>
                ) : name}
              </th>
              <td className="py-2 text-right tabular-nums">{daytime} %</td>
              <td className="py-2 text-right tabular-nums">{nighttime} %</td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}
