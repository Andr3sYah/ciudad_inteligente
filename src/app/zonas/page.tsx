import Link from "next/link";
import Image from "next/image";
import { populationReference } from "@/data/population";
import { projectName } from "@/config/project";
import { ZoneDirectory } from "../zone-directory";

const groups = [
  { kind: "comuna", label: "Comunas" },
  { kind: "corregimiento", label: "Corregimientos" },
] as const;

const zoneGroups = groups.map(({ kind, label }) => ({
  kind,
  label,
  zones: populationReference.features.map(({ properties }) => properties)
    .filter((zone) => zone.kind === kind && zone.projections)
    .toSorted((a, b) => a.name.localeCompare(b.name, "es-CO"))
    .map(({ code, name }) => ({ code, name })),
}));

export default function Home() {
  return (
    <main className="mx-auto max-w-7xl px-5 pb-16 sm:px-9">
      <header className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-b border-stone-300 py-5">
        <span className="flex items-center gap-2.5 text-sm font-semibold text-emerald-950">
          <span aria-hidden="true" className="relative h-6 w-6 rounded-full bg-emerald-950 after:absolute after:inset-1.5 after:rounded-full after:border after:border-[#e7c7a7]" />
          {projectName}
        </span>
        <nav aria-label="Navegación principal" className="flex flex-wrap gap-x-5 gap-y-2 text-sm font-medium text-emerald-950">
          <Link href="/" className="hover:underline">Mapa</Link>
          <Link href="/comparador" className="hover:underline">Comparar población</Link>
          <Link href="/seguridad" className="hover:underline">Cifras de seguridad</Link>
        </nav>
      </header>
      <section className="grid items-center gap-7 py-8 md:grid-cols-[0.9fr_1.1fr] md:gap-10 md:py-12">
        <div>
          <h1 className="font-editorial text-[clamp(3.2rem,7.3vw,6.5rem)] leading-[0.94] tracking-[-0.055em] text-emerald-950">
            Medellín,<br /> zona por zona.
          </h1>
          <p className="mt-5 max-w-[34ch] text-base leading-relaxed text-stone-700 sm:text-lg">
            Explora las comunas y los corregimientos de Medellín a través de su población, transporte y espacios públicos.
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3 text-sm font-semibold">
            <a href="#zonas" className="rounded-full bg-emerald-950 px-5 py-3 text-white hover:bg-emerald-800">Buscar una zona <span aria-hidden="true">↓</span></a>
            <Link href="/mapa" className="text-emerald-950 underline decoration-emerald-800/40 underline-offset-4 hover:decoration-emerald-950">Abrir mapa</Link>
          </div>
        </div>
        <figure className="relative aspect-[16/10] overflow-hidden rounded-[1.4rem] bg-emerald-900 md:aspect-[6/5]">
          <Image src="/medellin-valle.webp" fill preload sizes="(min-width: 1280px) 640px, (min-width: 768px) 52vw, 100vw"
            className="object-cover object-right" alt="Ilustración del Valle de Aburrá con edificios de ladrillo y una cabina del Metrocable entre las montañas" />
          <figcaption className="absolute bottom-3 left-3 rounded-full bg-[#f9f6ee] px-3 py-1.5 text-xs font-semibold text-emerald-950 sm:bottom-4 sm:left-4">
            Valle de Aburrá · Ilustración
          </figcaption>
        </figure>
      </section>
      <section id="zonas" aria-labelledby="zones-heading" className="scroll-mt-6 border-t border-stone-300 pt-7 md:grid md:grid-cols-[0.65fr_1fr] md:gap-10">
        <div className="mb-5">
          <h2 id="zones-heading" className="font-editorial text-4xl tracking-tight text-emerald-950">Encuentra tu zona</h2>
          <p className="mt-2 max-w-[36ch] text-sm leading-relaxed text-stone-700">Consulta las fichas de las 16 comunas y los 5 corregimientos de Medellín.</p>
        </div>
        <div>
          <ZoneDirectory groups={zoneGroups} />
        </div>
      </section>
    </main>
  );
}
