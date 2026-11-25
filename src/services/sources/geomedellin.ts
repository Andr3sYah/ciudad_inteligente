import { z } from "zod";

export const geomedellinUrl =
  "https://www.medellin.gov.co/servidormapas/rest/services/ServiciosCiudad/CartografiaBase/MapServer";

const position = z.tuple([z.number().min(-180).max(180), z.number().min(-90).max(90)]);
const polygon = z.array(z.array(position).min(4)).min(1);
export const territoryGeometry = z.discriminatedUnion("type", [
  z.object({ type: z.literal("Polygon"), coordinates: polygon }),
  z.object({ type: z.literal("MultiPolygon"), coordinates: z.array(polygon).min(1) }),
]);
const attributes = z.object({
  codigo: z.string().nullable(),
  nombre: z.string().nullable(),
  fecha_actualizacion: z.number().int().nullable(),
  subtipo_comunacorregimiento: z.union([z.literal(1), z.literal(2)]).optional(),
  subtipo_barriovereda: z.union([z.literal(1), z.literal(2)]).optional(),
  limitecomunacorregimientoid: z.string().nullable().optional(),
});
const collection = z.object({
  type: z.literal("FeatureCollection"),
  features: z.array(z.object({
    type: z.literal("Feature"),
    properties: attributes,
    geometry: territoryGeometry.nullable(),
  })).min(1),
});

type Kind = "comuna" | "corregimiento" | "barrio" | "vereda";
export interface Territory {
  kind: Kind;
  code: string;
  name: string;
  parent_kind: Kind | null;
  parent_code: string | null;
  source_updated_at: string | null;
  geometry: z.infer<typeof territoryGeometry>;
}

export function reconcileTerritories(parentPayload: unknown, childPayload: unknown) {
  const parents = collection.parse(parentPayload).features;
  const children = collection.parse(childPayload).features;
  const territories: Territory[] = [];
  const exclusions: Array<{ layer: number; code: string | null }> = [];
  const parentsByCode = new Map<string, Kind>();
  const codes = new Set<string>();

  for (const [layer, features] of [[10, parents], [9, children]] as const) {
    for (const feature of features) {
      const properties = feature.properties;
      const code = properties.codigo?.trim();
      if (!code || !/^\d+$/.test(code)) {
        exclusions.push({ layer, code: code ?? null });
        continue;
      }

      const name = properties.nombre?.trim();
      const subtype = layer === 10
        ? properties.subtipo_comunacorregimiento
        : properties.subtipo_barriovereda;
      if (!name || !feature.geometry || !subtype || codes.has(code)) {
        throw new Error("Registro territorial incompleto o duplicado: " + code);
      }

      const kind = layer === 10
        ? (subtype === 1 ? "comuna" : "corregimiento")
        : (subtype === 1 ? "barrio" : "vereda");
      const parentCode = layer === 9 ? properties.limitecomunacorregimientoid?.trim() : undefined;
      const parentKind = parentCode ? parentsByCode.get(parentCode) : undefined;
      if (layer === 9 && parentKind !== (kind === "barrio" ? "comuna" : "corregimiento")) {
        throw new Error("Padre territorial ausente o incompatible: " + code);
      }

      codes.add(code);
      if (layer === 10) parentsByCode.set(code, kind);
      territories.push({
        kind, code, name,
        parent_kind: parentKind ?? null,
        parent_code: parentCode ?? null,
        source_updated_at: properties.fecha_actualizacion === null
          ? null
          : new Date(properties.fecha_actualizacion).toISOString(),
        geometry: feature.geometry,
      });
    }
  }
  if (!parentsByCode.size || territories.length === parentsByCode.size) {
    throw new Error("La descarga no contiene ambos niveles territoriales");
  }
  return { territories, exclusions };
}

const layerFields = {
  9: "codigo,nombre,subtipo_barriovereda,limitecomunacorregimientoid,fecha_actualizacion",
  10: "codigo,nombre,subtipo_comunacorregimiento,fecha_actualizacion",
};

async function readArcGis(layer: 9 | 10, parameters: Record<string, string>, signal: AbortSignal) {
  const params = new URLSearchParams({ where: "1=1", ...parameters });
  const response = await fetch(geomedellinUrl + "/" + layer + "/query?" + params, {
    signal,
    redirect: "error",
    cache: "no-store",
  });
  if (!response.ok || !response.body) {
    throw new Error("GeoMedellín respondió HTTP " + response.status + " en capa " + layer);
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  const chunks: string[] = [];
  let size = 0;
  try {
    for (let next = await reader.read(); !next.done; next = await reader.read()) {
      size += next.value.length;
      if (size > 20 * 1024 * 1024) throw new Error("Respuesta geográfica demasiado grande");
      chunks.push(decoder.decode(next.value, { stream: true }));
    }
  } catch (error) {
    await reader.cancel().catch(() => {});
    throw error;
  } finally {
    reader.releaseLock();
  }
  chunks.push(decoder.decode());
  return JSON.parse(chunks.join("")) as unknown;
}

async function readLayer(layer: 9 | 10, signal: AbortSignal) {
  const { count } = z.object({ count: z.number().int().min(1).max(1000) })
    .parse(await readArcGis(layer, { returnCountOnly: "true", f: "json" }, signal));
  const payload = await readArcGis(layer, {
    outFields: layerFields[layer],
    outSR: "4326",
    returnGeometry: "true",
    orderByFields: "objectid",
    resultRecordCount: String(count),
    f: "geojson",
  }, signal);
  const { features } = z.object({ features: z.array(z.unknown()) }).parse(payload);
  if (features.length !== count) throw new Error("Descarga territorial incompleta en capa " + layer);
  return payload;
}

export async function collectMedellinTerritories() {
  const signal = AbortSignal.timeout(60_000);
  const [parents, children] = await Promise.all([readLayer(10, signal), readLayer(9, signal)]);
  return reconcileTerritories(parents, children);
}
