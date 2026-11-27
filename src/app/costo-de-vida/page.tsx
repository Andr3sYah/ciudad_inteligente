import Link from "next/link";
import { MonthlyBudget } from "./monthly-budget";

export const metadata = { title: "Costo de vida en Medellín" };

export default function CostOfLivingPage() {
  return (
    <main className="mx-auto max-w-5xl px-5 py-8 sm:px-9">
      <Link href="/" className="text-sm font-semibold text-emerald-950 underline underline-offset-4">Volver al mapa</Link>
      <h1 className="mt-4 font-editorial text-4xl tracking-tight text-emerald-950 sm:text-5xl">Costo de vida en Medellín</h1>
      <p className="mt-3 max-w-prose text-stone-700">Estima tu presupuesto mensual con tus propios gastos o con los precios que encuentres al buscar vivienda.</p>
      <MonthlyBudget />
      <section aria-labelledby="budget-sources" className="mt-8 border-t border-stone-300 pt-5">
        <h2 id="budget-sources" className="font-editorial text-2xl text-emerald-950">Referencias para tu presupuesto</h2>
        <ul className="mt-3 space-y-3 text-sm text-stone-700">
          <li>La tarifa de transporte depende del recorrido y de tu perfil Cívica.{" "}
            <a className="underline underline-offset-4" href="https://civica.metrodemedellin.gov.co/que-es-civica/tarifas/">Tarifas del Metro de Medellín</a>.</li>
          <li>El Observatorio ofrece mapas históricos de arriendo y venta para consultar cómo se distribuían las ofertas.{" "}
            <a className="underline underline-offset-4" href="https://www.medellin.gov.co/es/secretaria-gestion-y-control-territorial/oime/">Observatorio Inmobiliario</a>.</li>
        </ul>
      </section>
    </main>
  );
}
