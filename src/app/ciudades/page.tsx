import Link from "next/link";
import { CityDirectory } from "./city-directory";

export const metadata = { title: "Ciudades de Colombia" };

export default function CitiesPage() {
  return (
    <main className="mx-auto max-w-4xl px-5 py-8 sm:px-9">
      <Link href="/" className="text-sm font-semibold text-emerald-950 underline underline-offset-4">Inicio</Link>
      <h1 className="mt-4 font-editorial text-4xl tracking-tight text-emerald-950 sm:text-5xl">Ciudades de Colombia</h1>
      <CityDirectory />
    </main>
  );
}
