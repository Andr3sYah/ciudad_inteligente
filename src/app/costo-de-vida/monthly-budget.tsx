"use client";

import { useState } from "react";
import { formatColombianNumber } from "@/config/project";

const categories = [
  { key: "housing", label: "Arriendo o cuota de vivienda" },
  { key: "utilities", label: "Servicios e internet" },
  { key: "food", label: "Alimentación" },
  { key: "transport", label: "Transporte" },
  { key: "health", label: "Salud y cuidado" },
  { key: "other", label: "Otros gastos" },
] as const;

type Category = (typeof categories)[number]["key"];

export function MonthlyBudget() {
  const [expenses, setExpenses] = useState<Partial<Record<Category, number>>>({});
  const total = categories.reduce((sum, { key }) => sum + (expenses[key] ?? 0), 0);

  return (
    <section aria-labelledby="monthly-budget" className="mt-6 rounded-2xl border border-stone-200 bg-white p-5 sm:p-7">
      <h2 id="monthly-budget" className="font-editorial text-2xl text-emerald-950">Presupuesto mensual</h2>
      <p className="mt-1 text-sm text-stone-600">Ingresa valores en pesos colombianos (COP).</p>
      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        {categories.map(({ key, label }) => (
          <label key={key} className="text-sm font-medium text-emerald-950">
            {label}
            <input type="number" min={0} step={1} inputMode="numeric" value={expenses[key] ?? ""} placeholder="0"
              onChange={(event) => {
                const amount = event.target.valueAsNumber;
                setExpenses((previous) => ({
                  ...previous,
                  [key]: Number.isSafeInteger(amount) ? Math.max(0, amount) : undefined,
                }));
              }}
              className="mt-1 block w-full rounded-lg border border-stone-300 px-3 py-2 text-base focus-visible:outline-2 focus-visible:outline-emerald-800" />
          </label>
        ))}
      </div>
      <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-stone-200 pt-4">
        <output className="text-sm text-emerald-950">Total mensual <strong className="ml-2 text-xl tabular-nums">$ {formatColombianNumber(total)} COP</strong></output>
        <button type="button" onClick={() => setExpenses({})} className="text-sm font-medium text-emerald-950 underline underline-offset-4">Limpiar gastos</button>
      </div>
    </section>
  );
}
