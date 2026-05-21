"use client";

import { useState, useEffect } from "react";
import dynamic from "next/dynamic";
import StationSearch from "@/components/StationSearch";
import DepartureBoard from "@/components/DepartureBoard";
import FilterBar from "@/components/FilterBar";
import type { TransportFilter } from "@/components/FilterBar";
import type { Stop, Departure } from "@/types/transport";

const MapView = dynamic(() => import("@/components/MapView"), { ssr: false });

const DEFAULT_FILTERS: TransportFilter = {
  suburban: true,
  subway: true,
  regional: true,
  bus: false,
};

function LiveClock() {
  const [time, setTime] = useState("");

  useEffect(() => {
    const tick = () =>
      setTime(
        new Date().toLocaleTimeString("de-DE", {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
        })
      );
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  return (
    <span
      className="font-mono text-sm tabular-nums"
      style={{ color: "var(--text-primary)" }}
    >
      {time}
    </span>
  );
}

export default function Home() {
  const [selectedStop, setSelectedStop] = useState<Stop | null>(null);
  const [departures, setDepartures] = useState<Departure[]>([]);
  const [filters, setFilters] = useState<TransportFilter>(DEFAULT_FILTERS);
  const [mode, setMode] = useState<"departures" | "arrivals">("departures");
  const [mapOpen, setMapOpen] = useState(false);

  function handleStationSelect(stop: Stop) {
    setSelectedStop(stop);
    setDepartures([]);
    setMapOpen(false);
  }

  return (
    <div
      className="flex flex-col md:flex-row h-screen"
      style={{ background: "var(--bg)", color: "var(--text-primary)" }}
    >
      {/* ── Sol panel ────────────────────────────────────── */}
      <div
        className="w-full md:w-1/2 flex flex-col overflow-y-auto"
        style={{ background: "var(--panel)", borderRight: "1px solid var(--border)" }}
      >
        <div className="p-4 md:p-6 flex-1">

          {/* Header */}
          <header
            className="flex items-center justify-between mb-6 pb-4"
            style={{ borderBottom: "1px solid var(--border)" }}
          >
            <h1
              className="font-mono text-xl font-medium tracking-tight"
              style={{ color: "var(--text-primary)" }}
            >
              Berlin & Brandenburg
            </h1>

            <div className="flex items-center gap-2">
              <span
                className="inline-block w-2 h-2 rounded-full bg-green-500"
                style={{ animation: "pulse 2s cubic-bezier(0.4,0,0.6,1) infinite" }}
              />
              <span className="text-xs font-medium" style={{ color: "var(--text-muted)" }}>
                Canlı
              </span>
              <LiveClock />
            </div>
          </header>

          <StationSearch onSelect={handleStationSelect} />

          {selectedStop ? (
            <>
              <FilterBar
                filters={filters}
                onChange={setFilters}
                mode={mode}
                onModeChange={setMode}
              />
              <DepartureBoard
                stopId={selectedStop.id}
                stopName={selectedStop.name}
                filters={filters}
                mode={mode}
                onDeparturesChange={setDepartures}
              />
            </>
          ) : (
            /* Empty state — istasyon seçilmemiş */
            <div
              className="mt-16 flex flex-col items-center gap-3 text-center"
              style={{ color: "var(--text-muted)" }}
            >
              <svg
                width="36"
                height="36"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <rect x="2" y="6" width="20" height="12" rx="2" />
                <path d="M2 10h20" />
                <circle cx="7"  cy="15" r="1" fill="currentColor" stroke="none" />
                <circle cx="17" cy="15" r="1" fill="currentColor" stroke="none" />
                <path d="M7 6V4M17 6V4" />
              </svg>
              <p className="text-sm">İstasyon arayarak seferleri görüntüle</p>
            </div>
          )}
        </div>

        {/* Sticky mobile "Haritada Göster" butonu */}
        {selectedStop && (
          <div
            className="md:hidden sticky bottom-0 p-3"
            style={{
              background: "var(--panel)",
              borderTop: "1px solid var(--border)",
            }}
          >
            <button
              onClick={() => setMapOpen(true)}
              className="w-full py-3 rounded-lg text-sm font-medium text-white transition-opacity hover:opacity-90 active:opacity-75 cursor-pointer"
              style={{ background: "var(--accent)" }}
            >
              Haritada Göster
            </button>
          </div>
        )}
      </div>

      {/* ── Desktop harita ────────────────────────────────── */}
      <div
        className="hidden md:block md:w-1/2"
        style={{ borderLeft: "1px solid var(--border)" }}
      >
        <MapView station={selectedStop} departures={departures} />
      </div>

      {/* ── Mobil harita overlay ──────────────────────────── */}
      {mapOpen && (
        <div
          className="fixed inset-0 z-50 md:hidden"
          style={{ background: "var(--bg)" }}
        >
          <MapView station={selectedStop} departures={departures} />
          <button
            onClick={() => setMapOpen(false)}
            className="absolute top-4 right-4 z-50 rounded-full w-10 h-10 flex items-center justify-center text-sm font-bold shadow-lg transition-opacity hover:opacity-80 cursor-pointer"
            style={{
              background: "var(--panel)",
              border: "1px solid var(--border)",
              color: "var(--text-primary)",
            }}
          >
            ✕
          </button>
        </div>
      )}
    </div>
  );
}
