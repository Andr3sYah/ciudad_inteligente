import Link from "next/link";
import { projectName } from "../config/project";

export default function Home() {
  return (
    <main className="mx-auto max-w-4xl px-6 py-16">
      <h1 className="text-4xl font-semibold tracking-tight">{projectName}</h1>
      <p className="mt-4 max-w-prose text-stone-700">
        Explora Medellín y consulta la fuente de los límites territoriales disponibles.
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
    </main>
  );
}
