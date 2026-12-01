import Link from "next/link";
import Explorer from "@/components/map/explorer";
import { projectName } from "@/config/project";

export const metadata = { title: "Mapa de Medellín" };

export default function MapPage() {
  return (
    <main className="mx-auto max-w-[92rem] px-4 pb-8 sm:px-7">
      <header className="flex flex-wrap items-center justify-between gap-x-5 gap-y-2 border-b border-stone-300 py-4">
        <Link href="/" className="font-semibold text-emerald-950">{projectName}</Link>
        <nav aria-label="Navegación principal" className="flex flex-wrap gap-x-4 gap-y-2 text-sm font-medium text-emerald-950">
          <Link href="/ciudades" prefetch={false} className="hover:underline">Ciudades de Colombia</Link>
          <Link href="/zonas" className="hover:underline">Directorio de zonas</Link>
          <Link href="/comparador" className="hover:underline">Comparar población</Link>
          <Link href="/seguridad" className="hover:underline">Cifras de seguridad</Link>
          <Link href="/costo-de-vida" prefetch={false} className="hover:underline">Costo de vida</Link>
          <Link href="/ruido" prefetch={false} className="hover:underline">Ruido ambiental</Link>
          <Link href="/datos" className="hover:underline">Fuentes y datos</Link>
        </nav>
      </header>
      <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1 py-4">
        <h1 className="font-editorial text-4xl tracking-tight text-emerald-950 sm:text-5xl">Mapa de Medellín</h1>
        <p className="text-sm text-stone-700">Selecciona una zona para conocer su población, movilidad y servicios.</p>
      </div>
      <Explorer />
    </main>
  );
}
