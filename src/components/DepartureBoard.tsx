"use client";

import { useEffect, useState, useCallback } from "react";
import type { Departure } from "@/types/transport";
import type { TransportFilter } from "./FilterBar";
import DelayBadge from "./DelayBadge";
import { useInterval } from "@/hooks/useInterval";

interface Props {
  stopId: string;
  stopName: string;
  filters: TransportFilter;
  mode: "departures" | "arrivals";
  onDeparturesChange?: (departures: Departure[]) => void;
}

function formatTime(iso: string | null): string {
  if (!iso) return "—";
  return new Date(iso).toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit" });
}

export default function DepartureBoard({ stopId, stopName, filters, mode, onDeparturesChange }: Props) {
  const [departures, setDepartures] = useState<Departure[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchDepartures = useCallback(async () => {
    const params = new URLSearchParams({
      stopId,
      suburban: String(filters.suburban),
      subway:   String(filters.subway),
      regional: String(filters.regional),
      bus:      String(filters.bus),
      mode,
    });
    try {
      const res = await fetch(`/api/departures?${params}`);
      if (!res.ok) throw new Error(`Hata: ${res.status}`);
      const data = await res.json();
      setDepartures(data);
      onDeparturesChange?.(data);
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Bilinmeyen hata");
    } finally {
      setLoading(false);
    }
  }, [stopId, filters.suburban, filters.subway, filters.regional, filters.bus, mode]);

  useEffect(() => {
    setLoading(true);
    fetchDepartures();
  }, [fetchDepartures]);

  useInterval(fetchDepartures, 30_000);

  const modeLabel = mode === "arrivals" ? "Varışlar" : "Kalkışlar";

  if (loading) {
    return (
      <div className="mt-6 text-center text-gray-400">
        <div className="animate-spin inline-block w-6 h-6 border-2 border-blue-500 border-t-transparent rounded-full mb-2" />
        <p>{modeLabel} yükleniyor...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="mt-6 rounded-lg bg-red-950 border border-red-800 p-4 text-red-400">
        <strong>Hata:</strong> {error}
      </div>
    );
  }

  return (
    <div className="mt-6">
      <h2 className="text-lg font-semibold text-white mb-3">
        {stopName} — {modeLabel}
        <span className="ml-2 text-sm font-normal text-gray-500">(30sn&#39;de bir güncellenir)</span>
      </h2>
      {departures.length === 0 ? (
        <p className="text-gray-400">Sonraki 60 dakika içinde {modeLabel.toLowerCase()} bulunamadı.</p>
      ) : (
        <div className="overflow-x-auto rounded-lg border border-gray-800 shadow-sm">
          <table className="w-full table-fixed divide-y divide-gray-800 text-xs md:text-sm">
            <colgroup>
              <col className="w-16" />
              <col className="w-auto" />
              <col className="hidden md:table-column w-24" />
              <col className="w-20" />
              <col className="w-24" />
              <col className="hidden md:table-column w-16" />
            </colgroup>
            <thead className="bg-gray-900">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Hat</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Yön</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider hidden md:table-cell">Planlanan</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Gerçek</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Gecikme</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider hidden md:table-cell">Peron</th>
              </tr>
            </thead>
            <tbody className="bg-gray-900 divide-y divide-gray-800">
              {departures.map((d, i) => (
                <tr key={`${d.tripId}-${i}`} className="hover:bg-gray-800 transition-colors">
                  <td className="px-4 py-3 font-medium text-white whitespace-nowrap">{d.line.name}</td>
                  <td className="px-4 py-3 text-gray-300 max-w-xs truncate">{d.direction ?? d.provenance ?? "—"}</td>
                  <td className="px-4 py-3 text-gray-300 whitespace-nowrap font-mono hidden md:table-cell">{formatTime(d.plannedWhen)}</td>
                  <td className="px-4 py-3 text-gray-300 whitespace-nowrap font-mono">{formatTime(d.when)}</td>
                  <td className="px-4 py-3 whitespace-nowrap"><DelayBadge delay={d.delay} /></td>
                  <td className="px-4 py-3 text-gray-300 whitespace-nowrap hidden md:table-cell">{d.platform ?? d.plannedPlatform ?? "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
