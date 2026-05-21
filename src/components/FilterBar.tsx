"use client";

export type TransportFilter = {
  suburban: boolean; // S-Bahn
  subway: boolean;   // U-Bahn
  regional: boolean; // RE/RB
  bus: boolean;
};

interface Props {
  filters: TransportFilter;
  onChange: (f: TransportFilter) => void;
  mode: "departures" | "arrivals";
  onModeChange: (m: "departures" | "arrivals") => void;
}

const TOGGLES: { key: keyof TransportFilter; label: string }[] = [
  { key: "suburban", label: "S" },
  { key: "subway",   label: "U" },
  { key: "regional", label: "RE" },
  { key: "bus",      label: "Bus" },
];

export default function FilterBar({ filters, onChange, mode, onModeChange }: Props) {
  return (
    <div className="flex flex-wrap items-center gap-2 mt-4 mb-2">
      {TOGGLES.map(({ key, label }) => (
        <button
          key={key}
          onClick={() => onChange({ ...filters, [key]: !filters[key] })}
          className={`px-3 py-1 rounded text-xs md:text-sm font-medium transition-colors ${
            filters[key] ? "bg-blue-600 text-white" : "bg-gray-700 text-gray-300"
          }`}
        >
          {label}
        </button>
      ))}

      <div className="ml-auto flex gap-1">
        <button
          onClick={() => onModeChange("departures")}
          className={`px-3 py-1 rounded text-xs md:text-sm font-medium transition-colors ${
            mode === "departures" ? "bg-blue-600 text-white" : "bg-gray-700 text-gray-300"
          }`}
        >
          Kalkış
        </button>
        <button
          onClick={() => onModeChange("arrivals")}
          className={`px-3 py-1 rounded text-xs md:text-sm font-medium transition-colors ${
            mode === "arrivals" ? "bg-blue-600 text-white" : "bg-gray-700 text-gray-300"
          }`}
        >
          Varış
        </button>
      </div>
    </div>
  );
}
