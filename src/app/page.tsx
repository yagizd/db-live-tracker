"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import StationSearch from "@/components/StationSearch";
import DepartureBoard from "@/components/DepartureBoard";
import type { Stop, Departure } from "@/types/transport";

const MapView = dynamic(() => import("@/components/MapView"), { ssr: false });

export default function Home() {
  const [selectedStop, setSelectedStop] = useState<Stop | null>(null);
  const [departures, setDepartures] = useState<Departure[]>([]);

  function handleStationSelect(stop: Stop) {
    setSelectedStop(stop);
    setDepartures([]);
  }

  return (
    <div className="flex flex-col md:flex-row h-screen">
      <div className="w-full md:w-1/2 overflow-y-auto p-4">
        <header className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Berlin & Brandenburg Toplu Taşıma</h1>
          <p className="mt-1 text-gray-500">Gerçek zamanlı kalkış bilgileri</p>
        </header>

        <StationSearch onSelect={handleStationSelect} />

        {selectedStop && (
          <DepartureBoard
            stopId={selectedStop.id}
            stopName={selectedStop.name}
            onDeparturesChange={setDepartures}
          />
        )}
      </div>

      <div className="w-full h-64 md:h-auto md:w-1/2">
        <MapView station={selectedStop} departures={departures} />
      </div>
    </div>
  );
}
