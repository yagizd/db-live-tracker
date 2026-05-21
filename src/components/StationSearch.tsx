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

  // Bug 3: dropdown açılınca input görünür kalsın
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
      <label className="block text-sm font-medium text-gray-300 mb-1">İstasyon Ara</label>
      <div className="relative">
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Örn: Berlin Hbf"
          onBlur={() => setTimeout(() => { setResults([]); setOpen(false); }, 150)}
          onFocus={() => {
            setTimeout(() => {
              inputRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
            }, 300);
          }}
          className="w-full rounded-lg border border-gray-700 bg-gray-900 px-4 py-2.5 pr-10 text-white placeholder-gray-500 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
        />
        {loading && (
          <div className="absolute right-3 top-1/2 -translate-y-1/2">
            <div className="w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
          </div>
        )}
      </div>

      {error && (
        <p className="mt-1 text-sm text-red-600">{error}</p>
      )}

      {open && results.length > 0 && (
        <ul onMouseDown={(e) => e.preventDefault()} className="absolute top-full left-0 right-0 mt-1 z-10 rounded-lg border border-gray-700 bg-gray-900 shadow-lg max-h-60 overflow-auto">
          {results.map((stop) => (
            <li key={stop.id}>
              <button
                type="button"
                onClick={() => handleSelect(stop)}
                className="w-full text-left px-4 py-2.5 text-sm text-white hover:bg-gray-800 transition-colors"
              >
                {stop.name}
              </button>
            </li>
          ))}
        </ul>
      )}

      {open && results.length === 0 && !loading && (
        <div className="absolute top-full left-0 right-0 mt-1 z-10 rounded-lg border border-gray-700 bg-gray-900 shadow-lg px-4 py-3 text-sm text-gray-400">
          Sonuç bulunamadı.
        </div>
      )}
    </div>
  );
}
