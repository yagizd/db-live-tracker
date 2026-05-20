"use client";

import { useEffect, useState, useCallback } from "react";
import type { Departure } from "@/types/transport";
import DelayBadge from "./DelayBadge";
import { useInterval } from "@/hooks/useInterval";

interface Props {
  stopId: string;
  stopName: string;
  onDeparturesChange?: (departures: Departure[]) => void;
}

function formatTime(iso: string | null): string {
  if (!iso) return "—";
  return new Date(iso).toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit" });
}

export default function DepartureBoard({ stopId, stopName, onDeparturesChange }: Props) {
  const [departures, setDepartures] = useState<Departure[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchDepartures = useCallback(async () => {
    try {
      const res = await fetch(`/api/departures?stopId=${encodeURIComponent(stopId)}`);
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
  }, [stopId]);

  useEffect(() => {
    setLoading(true);
    fetchDepartures();
  }, [fetchDepartures]);

  useInterval(fetchDepartures, 30_000);

  if (loading) {
    return (
      <div className="mt-6 text-center text-gray-500">
        <div className="animate-spin inline-block w-6 h-6 border-2 border-blue-500 border-t-transparent rounded-full mb-2" />
        <p>Kalkışlar yükleniyor...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="mt-6 rounded-lg bg-red-50 border border-red-200 p-4 text-red-700">
        <strong>Hata:</strong> {error}
      </div>
    );
  }

  return (
    <div className="mt-6">
      <h2 className="text-lg font-semibold text-gray-800 mb-3">
        {stopName} — Kalkışlar
        <span className="ml-2 text-sm font-normal text-gray-400">(30sn&#39;de bir güncellenir)</span>
      </h2>
      {departures.length === 0 ? (
        <p className="text-gray-500">Sonraki 60 dakika içinde kalkış bulunamadı.</p>
      ) : (
        <div className="overflow-x-auto rounded-lg border border-gray-200 shadow-sm">
          <table className="min-w-full divide-y divide-gray-200 text-sm">
            <thead className="bg-gray-50">
              <tr>
                {["Hat", "Yön", "Planlanan", "Gerçek", "Gecikme", "Peron"].map((h) => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-100">
              {departures.map((d, i) => (
                <tr key={`${d.tripId}-${i}`} className="hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-3 font-medium text-gray-900 whitespace-nowrap">{d.line.name}</td>
                  <td className="px-4 py-3 text-gray-700 max-w-xs truncate">{d.direction}</td>
                  <td className="px-4 py-3 text-gray-600 whitespace-nowrap font-mono">{formatTime(d.plannedWhen)}</td>
                  <td className="px-4 py-3 text-gray-600 whitespace-nowrap font-mono">{formatTime(d.when)}</td>
                  <td className="px-4 py-3 whitespace-nowrap"><DelayBadge delay={d.delay} /></td>
                  <td className="px-4 py-3 text-gray-600 whitespace-nowrap">{d.platform ?? d.plannedPlatform ?? "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
