import { writeFile } from "node:fs/promises";
import { z } from "zod";
import { sourceLicense, populationMetadata } from "../src/config/map";
import { territoryGeometry, geomedellinUrl } from "../src/services/sources/geomedellin";

const service = "https://www.medellin.gov.co/servidormapas/rest/services/mapas_nacionales/VC_Distribucion_Poblacional/MapServer/1/query";
const firstYear = 2018;
const years = Array.from({ length: 13 }, (_, index) => firstYear + index);
const yearFields = years.map((year) => "total_" + year);
const populationFields = Object.fromEntries(yearFields.map((field) => [field, z.number().int().positive()]));
const projectionSchema = z.object({
  type: z.literal("FeatureCollection"),
  features: z.array(z.object({
    type: z.literal("Feature"),
    geometry: territoryGeometry,
    properties: z.object({ nombre: z.string().trim().min(1), ...populationFields }),
  })).length(21),
});
const administrationSchema = z.object({
  features: z.array(z.object({
    attributes: z.object({
      codigo: z.string().nullable(),
      nombre: z.string().nullable(),
      subtipo_comunacorregimiento: z.union([z.literal(1), z.literal(2)]),
    }),
  })),
});

function normalize(name: string) {
  return name.replace(/^Corregimiento de /i, "").trim()
    .normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();
}

async function fetchArcGis(endpoint: string, parameters: Record<string, string>) {
  const params = new URLSearchParams({ where: "1=1", ...parameters });
  const response = await fetch(endpoint + "?" + params, {
    signal: AbortSignal.timeout(30_000),
    redirect: "error",
  });
  if (!response.ok) throw new Error("GeoMedellín respondió HTTP " + response.status);
  return response.json() as Promise<unknown>;
}

async function main() {
  const [projections, administrative] = await Promise.all([
    fetchArcGis(service, {
      f: "geojson", outFields: ["nombre", ...yearFields].join(","), returnGeometry: "true",
      outSR: "4326", maxAllowableOffset: "0.00004",
    }).then((payload) => projectionSchema.parse(payload)),
    fetchArcGis(geomedellinUrl + "/10/query", {
      f: "json", outFields: "codigo,nombre,subtipo_comunacorregimiento", returnGeometry: "false",
    }).then((payload) => administrationSchema.parse(payload)),
  ]);

  const byName = new Map(administrative.features.flatMap(({ attributes }) =>
    attributes.codigo && /^\d+$/.test(attributes.codigo) && attributes.nombre
      ? [[normalize(attributes.nombre), attributes] as const] : [],
  ));
  if (byName.size !== 21) throw new Error("El catálogo administrativo no contiene 21 nombres únicos");
  const codes = new Set<string>();
  const features = projections.features.map(({ properties, geometry }) => {
    const match = byName.get(normalize(properties.nombre));
    if (!match?.codigo || codes.has(match.codigo)) throw new Error("No se pudo conciliar " + properties.nombre);
    codes.add(match.codigo);
    return {
      type: "Feature",
      geometry,
      properties: {
        code: match.codigo,
        name: properties.nombre,
        kind: match.subtipo_comunacorregimiento === 1 ? "comuna" : "corregimiento",
        sourceName: "Distrito Especial de Ciencia, Tecnología e Innovación de Medellín · GeoMedellín · Departamento Administrativo de Planeación, Subdirección de Prospectiva, Información y Evaluación Estratégica · DANE",
        sourceUrl: populationMetadata,
        licenseUrl: sourceLicense,
        updatedAt: null,
        projections: yearFields.map((field) => (properties as Record<string, string | number>)[field]),
      },
    };
  });
  features.sort((a, b) => a.properties.code.localeCompare(b.properties.code));
  if (features.filter((feature) => feature.properties.kind === "comuna").length !== 16) {
    throw new Error("La fuente no contiene las 16 comunas esperadas");
  }
  await writeFile("src/data/population-reference.json", JSON.stringify({ type: "FeatureCollection", features }) + "\n");
  console.log("Se verificaron 16 comunas y 5 corregimientos con 13 proyecciones anuales cada uno.");
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : "Falló la descarga de la referencia poblacional.");
  process.exitCode = 1;
});
