"use client";

import { useState } from "react";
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
    <div className="flex flex-col md:flex-row h-screen bg-gray-950 text-white">
      {/* Sol panel — mobilde tam genişlik */}
      <div className="w-full md:w-1/2 overflow-y-auto p-3 md:p-6 bg-gray-950 md:border-r md:border-gray-800">
        <header className="mb-8">
          <h1 className="text-2xl md:text-3xl font-bold text-white">Berlin & Brandenburg Toplu Taşıma</h1>
          <p className="mt-1 text-gray-400">Gerçek zamanlı kalkış bilgileri</p>
        </header>

        <StationSearch onSelect={handleStationSelect} />

        {selectedStop && (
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
        )}

        {/* Mobilde "Haritada Göster" butonu — sadece istasyon seçilmişse */}
        {selectedStop && (
          <button
            onClick={() => setMapOpen(true)}
            className="md:hidden mt-4 w-full py-2 bg-blue-600 hover:bg-blue-700 rounded-lg text-sm text-white"
          >
            🗺 Haritada Göster
          </button>
        )}
      </div>

      {/* Desktop harita — mobilde gizli */}
      <div className="hidden md:block md:w-1/2">
        <MapView station={selectedStop} departures={departures} />
      </div>

      {/* Mobil harita overlay */}
      {mapOpen && (
        <div className="fixed inset-0 z-50 md:hidden bg-gray-950">
          <MapView station={selectedStop} departures={departures} />
          <button
            onClick={() => setMapOpen(false)}
            className="absolute top-4 right-4 z-50 bg-gray-900 text-white rounded-full w-10 h-10 flex items-center justify-center text-lg shadow-lg"
          >
            ✕
          </button>
        </div>
      )}
    </div>
  );
}
