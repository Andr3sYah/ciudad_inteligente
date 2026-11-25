import booleanPointInPolygon from "@turf/boolean-point-in-polygon";
import { populationProjection, type TerritoryCollection } from "../config/map";
import { transportSource, type TransportSnapshot } from "../config/transport";

export type TerritoryFeature = TerritoryCollection["features"][number];

export function buildTerritoryFacts(feature: TerritoryFeature, year: number, transport: TransportSnapshot) {
  const { code, name, kind, projections, sourceName, sourceUrl, licenseUrl } = feature.properties;
  const byMode = { metro: 0, cable: 0, tram: 0 };
  for (const stop of transport.stops) {
    if (booleanPointInPolygon([stop.lon, stop.lat], feature, { ignoreBoundary: true })) {
      byMode[stop.mode]++;
    }
  }
  const projected = projections && populationProjection(projections, year);
  const previous = projections && populationProjection(projections, year - 1);
  return {
    territory: { code, name, kind },
    population: projected === undefined ? null : {
      year,
      projected,
      previousYear: previous === undefined ? null : { year: year - 1, projected: previous },
      source: { name: sourceName, url: sourceUrl, license: licenseUrl },
    },
    transport: {
      total: byMode.metro + byMode.cable + byMode.tram,
      byMode,
      spatialCoverage: "strictly_inside_boundary" as const,
      source: { url: transportSource.copyright, license: transport.license, timestamp: transport.sourceTimestamp },
    },
  };
}
