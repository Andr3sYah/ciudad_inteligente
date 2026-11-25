import { projectName } from "../config/project";

export default function Home() {
  return (
    <main className="mx-auto max-w-4xl px-6 py-16">
      <h1 className="text-4xl font-semibold tracking-tight">{projectName}</h1>
      <p className="mt-4 max-w-prose text-stone-700">
        El mapa y las fichas territoriales estarán disponibles cuando se complete la importación de la cartografía oficial.
      </p>
    </main>
  );
}
