"use client";

import { useState } from "react";
import { formatColombianNumber } from "@/config/project";
import type { SecurityObservation } from "@/config/security";

const field = "mt-2 w-full rounded-lg border border-stone-300 bg-white px-3 py-2.5 text-sm";

export function SecurityExplorer({ observations }: { observations: SecurityObservation[] }) {
  const categories = [...new Set(observations.map(({ category }) => category))];
  const years = [...new Set(observations.map(({ year }) => year))].sort((a, b) => b - a);
  const [category, setCategory] = useState(categories[0]);
  const [year, setYear] = useState(years[0]);
  const counts = new Map(observations.filter((item) => item.category === category).map((item) => [item.year, item.count]));
  const history = years.filter((item) => item <= year).slice(0, 5).map((item) => ({ year: item, count: counts.get(item) }));
  const current = counts.get(year);
  const previous = counts.get(year - 1);
  const difference = current !== undefined && previous !== undefined ? current - previous : undefined;

  return (
    <section aria-label="Consultar cifras de seguridad" className="rounded-2xl border border-stone-200 bg-white p-4 sm:p-6">
      <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_9rem]">
        <div>
          <label htmlFor="security-category" className="text-sm font-semibold">Conducta registrada</label>
          <select id="security-category" className={field} value={category} onChange={(event) => setCategory(event.target.value)}>
            {categories.map((item) => <option key={item}>{item}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="security-year" className="text-sm font-semibold">Año</label>
          <select id="security-year" className={field} value={year} onChange={(event) => setYear(Number(event.target.value))}>
            {years.map((item) => <option key={item}>{item}</option>)}
          </select>
        </div>
      </div>
      <div role="status" className="mt-5 rounded-lg bg-emerald-50 p-4 text-sm text-emerald-950">
        <p>{current === undefined ? "Sin datos para la conducta seleccionada en " + year + "."
          : formatColombianNumber(current) + " casos registrados en " + year + "."}</p>
        {difference !== undefined && <p className="mt-1">
          {difference === 0 ? "El conteo coincide con el año anterior."
            : formatColombianNumber(Math.abs(difference)) + " casos " + (difference > 0 ? "más" : "menos") + " que en " + (year - 1) + "."}
        </p>}
      </div>
      <table className="mt-5 w-full text-left text-sm">
        <caption className="pb-3 text-left font-semibold">Serie de {category}</caption>
        <thead className="border-b border-stone-200">
          <tr><th scope="col" className="pb-2">Año</th><th scope="col" className="pb-2 text-right">Casos</th></tr>
        </thead>
        <tbody>
          {history.map(({ year: item, count }) => (
            <tr key={item} className="border-b border-stone-100">
              <th scope="row" className="py-2 font-medium">{item}</th>
              <td className="py-2 text-right">{count === undefined ? "Sin datos" : formatColombianNumber(count)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
