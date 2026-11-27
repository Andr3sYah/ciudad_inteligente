import Link from "next/link";
import Explorer from "@/components/map/explorer";

export const metadata = { title: "Mapa de Medellín" };

export default function MapPage() {
  return (
    <main className="mx-auto max-w-[92rem] px-4 py-7 sm:px-7">
      <Link href="/" className="text-sm font-medium text-emerald-900 underline underline-offset-4">Inicio</Link>
      <h1 className="mb-5 mt-2 font-editorial text-4xl tracking-tight text-emerald-950 sm:text-5xl">Mapa de Medellín</h1>
      <Explorer />
    </main>
  );
}
