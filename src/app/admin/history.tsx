"use client";

import { useState, type FormEvent } from "react";
import type { GeoSyncRun } from "@/types/geo-sync";

const outcomeLabels = { ok: "Completada", source_error: "Error de fuente", write_error: "Error de escritura" };
const date = new Intl.DateTimeFormat("es-CO", {
  dateStyle: "medium", timeStyle: "short", timeZone: "America/Bogota",
});

export default function History() {
  const [runs, setRuns] = useState<GeoSyncRun[]>();
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function load(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (loading) return;
    const form = event.currentTarget;
    const credential = new FormData(form).get("credential");
    form.reset();
    if (typeof credential !== "string" || !credential) return;

    setLoading(true);
    setRuns(undefined);
    setMessage("Consultando bitácora…");
    try {
      const response = await fetch("/api/admin/geo-sync", {
        headers: { Authorization: "Bearer " + credential },
        cache: "no-store",
        redirect: "error",
        signal: AbortSignal.timeout(10_000),
      });
      if (!response.ok) {
        setMessage(response.status === 401 ? "La clave de administración es incorrecta." : "La bitácora no está disponible.");
        return;
      }
      const data = await response.json() as { runs: GeoSyncRun[] };
      setRuns(data.runs);
      setMessage(data.runs.length === 0 ? "Todavía no hay ejecuciones registradas." : "");
    } catch {
      setMessage("La bitácora no está disponible.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <form method="post" action="/admin" onSubmit={load} className="flex max-w-lg flex-wrap items-end gap-3">
        <label className="min-w-56 flex-1 text-sm font-semibold">
          Clave de administración
          <input type="password" name="credential" required autoComplete="off"
            className="mt-2 w-full rounded-lg border border-stone-300 bg-white p-2.5" />
        </label>
        <button type="submit" disabled={loading} className="rounded-lg bg-emerald-800 px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-60">
          Consultar
        </button>
      </form>
      <p role="status" className="my-3 text-sm text-stone-700">{message}</p>
      {runs && runs.length > 0 && (
        <div className="overflow-x-auto rounded-xl border border-stone-200 bg-white">
          <table className="w-full text-left text-sm [&_td]:px-3 [&_td]:py-3 [&_th]:px-3 [&_th]:py-3">
            <caption className="sr-only">Últimas ejecuciones de GeoMedellín</caption>
            <thead className="bg-stone-100">
              <tr>{["Finalización", "Origen", "Resultado", "Conciliados", "Excluidos", "Cambios"].map((label) => (
                <th key={label} scope="col">{label}</th>
              ))}</tr>
            </thead>
            <tbody>
              {runs.map((run) => (
                <tr key={run.id} className="border-t border-stone-200">
                  <td className="whitespace-nowrap">{date.format(new Date(run.finishedAt))}</td>
                  <td>{run.trigger === "cli" ? "CLI" : "HTTP"}</td>
                  <td>{outcomeLabels[run.outcome]}</td>
                  <td>{run.matched}</td><td>{run.excluded}</td><td>{run.changed}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
