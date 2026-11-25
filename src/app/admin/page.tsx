import Link from "next/link";
import History from "./history";

export const metadata = { title: "Bitácora de GeoMedellín", robots: { index: false, follow: false } };

export default function AdminPage() {
  return (
    <main className="mx-auto max-w-5xl px-4 py-8 sm:px-7">
      <Link href="/" className="text-sm text-emerald-900 underline">Inicio</Link>
      <h1 className="mb-5 mt-2 text-3xl font-semibold tracking-tight">Bitácora de GeoMedellín</h1>
      <History />
    </main>
  );
}
