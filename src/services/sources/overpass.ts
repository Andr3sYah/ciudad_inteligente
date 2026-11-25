export const colombiaOverpass = "https://overpass.osm.lat/api/interpreter";
const globalOverpass = "https://maps.mail.ru/osm/tools/overpass/api/interpreter";

export async function downloadOverpass(query: string, maxBytes = 256 * 1024, endpoint = globalOverpass): Promise<unknown> {
  const response = await fetch(endpoint + "?data=" + encodeURIComponent(query), {
    headers: { Accept: "application/json" },
    redirect: "error",
    signal: AbortSignal.timeout(25_000),
  });
  if (!response.ok || !response.body) throw new Error("Overpass respondió HTTP " + response.status);
  const reader = response.body.getReader();
  const decoder = new TextDecoder("utf-8", { fatal: true });
  let text = "";
  let size = 0;
  try {
    for (let chunk = await reader.read(); !chunk.done; chunk = await reader.read()) {
      size += chunk.value.length;
      if (size > maxBytes) throw new Error("La respuesta supera el tamaño esperado");
      text += decoder.decode(chunk.value, { stream: true });
    }
    text += decoder.decode();
  } catch (error) {
    await reader.cancel().catch(() => {});
    throw error;
  } finally {
    reader.releaseLock();
  }
  return JSON.parse(text) as unknown;
}
