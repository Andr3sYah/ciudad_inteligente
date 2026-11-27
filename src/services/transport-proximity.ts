import distance from "@turf/distance";
import type { MapPoint } from "../config/transport";

export function nearestTransportStops<Stop extends MapPoint & { id: string | number }>(point: MapPoint, stops: readonly Stop[]) {
  return stops.map((stop) => ({
    stop,
    meters: distance([point.lon, point.lat], [stop.lon, stop.lat], { units: "meters" }),
  })).sort((a, b) => a.meters - b.meters || String(a.stop.id).localeCompare(String(b.stop.id))).slice(0, 3);
}

const decimal = new Intl.NumberFormat("es-CO", { maximumFractionDigits: 1 });
const integer = new Intl.NumberFormat("es-CO", { maximumFractionDigits: 0 });

export function formatTransportDistance(meters: number) {
  return meters >= 1000 ? decimal.format(meters / 1000) + " km" : integer.format(meters) + " m";
}
