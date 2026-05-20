import type { Stop, Departure } from "@/types/transport";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE ?? 'https://v6.vbb.transport.rest'

export async function searchLocations(query: string): Promise<Stop[]> {
  const params = new URLSearchParams({ query, results: "10" });
  const res = await fetch(`${API_BASE}/locations?${params}`);
  if (!res.ok) throw new Error(`DB API error: ${res.status}`);
  const data = await res.json();
  return data as Stop[];
}

export interface DepartureOptions {
  suburban: boolean;
  subway: boolean;
  regional: boolean;
  bus: boolean;
  mode: "departures" | "arrivals";
}

const DEFAULT_OPTIONS: DepartureOptions = {
  suburban: true,
  subway: true,
  regional: true,
  bus: false,
  mode: "departures",
};

export async function getDepartures(
  stopId: string,
  opts: DepartureOptions = DEFAULT_OPTIONS
): Promise<Departure[]> {
  const params = new URLSearchParams({
    suburban: String(opts.suburban),
    subway: String(opts.subway),
    regional: String(opts.regional),
    bus: String(opts.bus),
    ferry: "false",
    tram: "false",
    duration: "60",
    results: "20",
  });
  const endpoint = opts.mode === "arrivals" ? "arrivals" : "departures";
  const res = await fetch(`${API_BASE}/stops/${stopId}/${endpoint}?${params}`);
  if (!res.ok) throw new Error(`DB API error: ${res.status}`);
  const data = await res.json();
  return (data.departures ?? data.arrivals ?? data) as Departure[];
}
