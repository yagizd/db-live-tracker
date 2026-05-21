"use client";

import { useState, useEffect, useRef } from "react";
import type { Stop } from "@/types/transport";

interface Props {
  onSelect: (stop: Stop) => void;
}

export default function StationSearch({ onSelect }: Props) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Stop[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [focused, setFocused] = useState(false);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);

    if (query.length < 2) {
      setResults([]);
      setOpen(false);
      return;
    }

    debounceRef.current = setTimeout(async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(`/api/locations?query=${encodeURIComponent(query)}`);
        if (!res.ok) throw new Error(`Hata: ${res.status}`);
        const data: Stop[] = await res.json();
        setResults(data.filter((s) => s.id && s.name));
        setOpen(true);
      } catch (e) {
        setError(e instanceof Error ? e.message : "Arama başarısız");
        setResults([]);
      } finally {
        setLoading(false);
      }
    }, 300);

    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [query]);

  useEffect(() => {
    if (results.length > 0) {
      inputRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }, [results]);

  function handleSelect(stop: Stop) {
    setQuery("");
    setOpen(false);
    setResults([]);
    onSelect(stop);
  }

  return (
    <div className="relative w-full max-w-lg">
      <label
        className="block text-xs font-medium uppercase tracking-widest mb-2"
        style={{ color: "var(--text-muted)" }}
      >
        İstasyon
      </label>

      <div className="relative">
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="İstasyon ara..."
          onBlur={() => {
            setFocused(false);
            setTimeout(() => {
              setResults([]);
              setOpen(false);
            }, 150);
          }}
          onFocus={() => {
            setFocused(true);
            setTimeout(() => {
              inputRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
            }, 300);
          }}
          className="w-full rounded-lg px-4 py-2.5 pr-10 text-sm outline-none transition-all duration-200"
          style={{
            background: "var(--bg)",
            color: "var(--text-primary)",
            border: focused ? "1px solid var(--accent)" : "1px solid var(--border)",
            boxShadow: focused ? "0 0 0 3px var(--accent-glow)" : "none",
          }}
        />

        {loading && (
          <div className="absolute right-3 top-1/2 -translate-y-1/2">
            <div
              className="w-4 h-4 rounded-full animate-spin"
              style={{
                border: "2px solid var(--accent)",
                borderTopColor: "transparent",
              }}
            />
          </div>
        )}
      </div>

      {error && (
        <p className="mt-1 text-xs text-red-400">{error}</p>
      )}

      {/* Sonuç listesi — yukarı açılır */}
      {open && results.length > 0 && (
        <ul
          onMouseDown={(e) => e.preventDefault()}
          className="absolute bottom-full left-0 right-0 mb-1 z-10 rounded-lg overflow-auto max-h-60 shadow-xl"
          style={{
            background: "var(--panel)",
            border: "1px solid var(--border)",
          }}
        >
          {results.map((stop) => (
            <li key={stop.id}>
              <button
                type="button"
                onClick={() => handleSelect(stop)}
                className="search-item w-full text-left px-4 py-2.5 text-sm cursor-pointer"
                style={{ color: "var(--text-primary)" }}
              >
                {stop.name}
              </button>
            </li>
          ))}
        </ul>
      )}

      {/* Sonuç yok — yukarı açılır */}
      {open && results.length === 0 && !loading && (
        <div
          className="absolute bottom-full left-0 right-0 mb-1 z-10 rounded-lg px-4 py-3 text-sm shadow-xl"
          style={{
            background: "var(--panel)",
            border: "1px solid var(--border)",
            color: "var(--text-muted)",
          }}
        >
          Sonuç bulunamadı.
        </div>
      )}
    </div>
  );
}
