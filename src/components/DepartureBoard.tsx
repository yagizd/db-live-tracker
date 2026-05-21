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
  return new Date(iso).toLocaleTimeString("de-DE", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function LineChip({ name }: { name: string }) {
  return (
    <span
      className="inline-block px-1.5 py-0.5 rounded text-xs font-mono font-bold"
      style={{
        border: "1px solid var(--border)",
        color: "var(--text-primary)",
        background: "rgba(255,255,255,0.04)",
        letterSpacing: "0.03em",
      }}
    >
      {name}
    </span>
  );
}

/* Skeleton loading rows */
const SKELETON_WIDTHS = [
  [36, 100, 40, 40, 48, 24],
  [44, 140, 40, 40, 48, 24],
  [32, 120, 40, 40, 48, 24],
  [40, 160, 40, 40, 48, 24],
  [36, 110, 40, 40, 48, 24],
];

function SkeletonRows() {
  return (
    <>
      {SKELETON_WIDTHS.map((cols, i) => (
        <tr
          key={i}
          style={{
            borderBottom: "1px solid var(--border)",
            opacity: 1 - i * 0.15,
          }}
        >
          {cols.map((w, j) => (
            <td
              key={j}
              className={`px-4 py-3 ${j === 2 || j === 5 ? "hidden md:table-cell" : ""}`}
            >
              <div
                className="rounded animate-pulse"
                style={{
                  width: w,
                  height: 11,
                  background: "var(--border)",
                }}
              />
            </td>
          ))}
        </tr>
      ))}
    </>
  );
}

const HEADERS = [
  { label: "Hat",      right: false, hidden: false },
  { label: "Yön",      right: false, hidden: false },
  { label: "Planlanan",right: false, hidden: true  },
  { label: "Gerçek",   right: false, hidden: false },
  { label: "Gecikme",  right: true,  hidden: false },
  { label: "Peron",    right: false, hidden: true  },
];

export default function DepartureBoard({
  stopId,
  stopName,
  filters,
  mode,
  onDeparturesChange,
}: Props) {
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

  if (error) {
    return (
      <div
        className="mt-6 rounded-lg p-4 text-sm"
        style={{
          background: "rgba(239,68,68,0.08)",
          border: "1px solid rgba(239,68,68,0.25)",
          color: "#f87171",
        }}
      >
        <strong>Hata:</strong> {error}
      </div>
    );
  }

  return (
    <div className="mt-6">
      {/* Board başlık satırı */}
      <div className="flex items-baseline gap-2 mb-3">
        <h2
          className="text-sm font-mono font-medium"
          style={{ color: "var(--text-primary)" }}
        >
          {stopName}
        </h2>
        <span className="text-xs" style={{ color: "var(--text-muted)" }}>
          — {modeLabel}
        </span>
        <span
          className="ml-auto text-xs font-mono"
          style={{ color: "var(--text-muted)" }}
        >
          30s
        </span>
      </div>

      {/* Boş state — sadece veri geldikten sonra göster */}
      {!loading && departures.length === 0 ? (
        <div
          className="mt-10 flex flex-col items-center gap-3 text-center"
          style={{ color: "var(--text-muted)" }}
        >
          <svg
            width="28"
            height="28"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.3"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <rect x="2" y="6" width="20" height="12" rx="2" />
            <path d="M2 10h20" />
            <circle cx="7"  cy="15" r="1" fill="currentColor" stroke="none" />
            <circle cx="17" cy="15" r="1" fill="currentColor" stroke="none" />
          </svg>
          <p className="text-sm">
            Sonraki 60 dakikada {modeLabel.toLowerCase()} bulunamadı.
          </p>
        </div>
      ) : (
        <div
          className="overflow-x-auto rounded-lg"
          style={{ border: "1px solid var(--border)" }}
        >
          <table className="w-full table-fixed text-xs md:text-sm">
            <colgroup>
              <col className="w-16" />
              <col className="w-auto" />
              <col className="hidden md:table-column w-24" />
              <col className="w-20" />
              <col className="w-24" />
              <col className="hidden md:table-column w-16" />
            </colgroup>

            <thead>
              <tr style={{ background: "var(--bg)", borderBottom: "1px solid var(--border)" }}>
                {HEADERS.map(({ label, right, hidden }) => (
                  <th
                    key={label}
                    className={[
                      "px-4 py-3",
                      right ? "text-right" : "text-left",
                      hidden ? "hidden md:table-cell" : "",
                    ].join(" ")}
                    style={{
                      fontSize: "0.6rem",
                      fontWeight: 500,
                      letterSpacing: "0.1em",
                      textTransform: "uppercase",
                      color: "var(--text-muted)",
                    }}
                  >
                    {label}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody style={{ background: "var(--panel)" }}>
              {loading ? (
                <SkeletonRows />
              ) : (
                departures.map((d, i) => (
                  <tr
                    key={`${d.tripId}-${i}`}
                    className="departure-row"
                    style={{ borderBottom: "1px solid var(--border)" }}
                  >
                    <td className="px-4 py-3 whitespace-nowrap">
                      <LineChip name={d.line.name} />
                    </td>
                    <td
                      className="px-4 py-3 max-w-xs truncate"
                      style={{ color: "var(--text-primary)" }}
                    >
                      {d.direction ?? d.provenance ?? "—"}
                    </td>
                    <td
                      className="px-4 py-3 whitespace-nowrap font-mono hidden md:table-cell"
                      style={{ color: "var(--text-muted)", fontVariantNumeric: "tabular-nums" }}
                    >
                      {formatTime(d.plannedWhen)}
                    </td>
                    <td
                      className="px-4 py-3 whitespace-nowrap font-mono"
                      style={{ color: "var(--text-primary)", fontVariantNumeric: "tabular-nums" }}
                    >
                      {formatTime(d.when)}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-right">
                      <DelayBadge delay={d.delay} />
                    </td>
                    <td
                      className="px-4 py-3 whitespace-nowrap font-mono hidden md:table-cell"
                      style={{ color: "var(--text-muted)" }}
                    >
                      {d.platform ?? d.plannedPlatform ?? "—"}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
