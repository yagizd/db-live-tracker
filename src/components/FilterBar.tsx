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

const TOGGLES: {
  key: keyof TransportFilter;
  label: string;
  activeColor: string;
}[] = [
  { key: "suburban", label: "S",   activeColor: "#4ade80" }, // green-400
  { key: "subway",   label: "U",   activeColor: "#c084fc" }, // purple-400
  { key: "regional", label: "RE",  activeColor: "#fb923c" }, // orange-400
  { key: "bus",      label: "Bus", activeColor: "#94a3b8" }, // slate-400
];

export default function FilterBar({ filters, onChange, mode, onModeChange }: Props) {
  return (
    <div className="flex flex-wrap items-center gap-1 mt-5 mb-3">

      {/* Transport type toggles */}
      {TOGGLES.map(({ key, label, activeColor }) => (
        <button
          key={key}
          onClick={() => onChange({ ...filters, [key]: !filters[key] })}
          className="px-3 py-1.5 text-xs font-mono font-medium transition-all duration-150 cursor-pointer"
          style={{
            color: filters[key] ? activeColor : "var(--text-muted)",
            borderBottom: filters[key]
              ? `2px solid ${activeColor}`
              : "2px solid transparent",
            background: "transparent",
          }}
        >
          {label}
        </button>
      ))}

      {/* Kalkış / Varış pill toggle */}
      <div
        className="ml-auto flex rounded-lg overflow-hidden text-xs font-medium"
        style={{ border: "1px solid var(--border)" }}
      >
        <button
          onClick={() => onModeChange("departures")}
          className="px-3 py-1.5 transition-all duration-150 cursor-pointer"
          style={{
            background: mode === "departures" ? "var(--accent)" : "transparent",
            color: mode === "departures" ? "#fff" : "var(--text-muted)",
          }}
        >
          Kalkış
        </button>
        <button
          onClick={() => onModeChange("arrivals")}
          className="px-3 py-1.5 transition-all duration-150 cursor-pointer"
          style={{
            background: mode === "arrivals" ? "var(--accent)" : "transparent",
            color: mode === "arrivals" ? "#fff" : "var(--text-muted)",
          }}
        >
          Varış
        </button>
      </div>
    </div>
  );
}
