"use client";

import { useEffect, useRef, useState } from "react";
import mapboxgl from "mapbox-gl";
import "mapbox-gl/dist/mapbox-gl.css";
import type { Stop, Departure } from "@/types/transport";

const TOKEN = process.env.NEXT_PUBLIC_MAPBOX_TOKEN ?? "";

interface Props {
  station: Stop | null;
  departures: Departure[];
}

function getPinColor(departures: Departure[]): string {
  if (!departures.length) return "#22c55e";
  const hasLong = departures.some((d) => d.delay !== null && d.delay >= 300);
  if (hasLong) return "#ef4444";
  const hasAny = departures.some((d) => d.delay !== null && d.delay > 0);
  return hasAny ? "#eab308" : "#22c55e";
}

export default function MapView({ station, departures }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<mapboxgl.Map | null>(null);
  const markerRef = useRef<mapboxgl.Marker | null>(null);
  const [mapReady, setMapReady] = useState(false);

  // Init map once
  useEffect(() => {
    if (!TOKEN || !containerRef.current) return;
    mapboxgl.accessToken = TOKEN;
    const map = new mapboxgl.Map({
      container: containerRef.current,
      style: "mapbox://styles/mapbox/dark-v11",
      center: [13.405, 52.52],
      zoom: 10,
    });
    map.on("load", () => {
      mapRef.current = map;
      setMapReady(true);
    });
    return () => {
      map.remove();
      mapRef.current = null;
      setMapReady(false);
    };
  }, []);

  // flyTo + marker on station/departures change
  useEffect(() => {
    if (!mapReady || !mapRef.current || !station) return;
    const { longitude, latitude } = station.location;

    mapRef.current.flyTo({ center: [longitude, latitude], zoom: 14 });

    if (markerRef.current) markerRef.current.remove();
    const el = document.createElement("div");
    el.style.cssText = `
      width: 16px; height: 16px; border-radius: 50%;
      background: ${getPinColor(departures)};
      border: 2px solid white;
      box-shadow: 0 0 8px rgba(0,0,0,0.5);
    `;
    markerRef.current = new mapboxgl.Marker({ element: el })
      .setLngLat([longitude, latitude])
      .setPopup(new mapboxgl.Popup({ offset: 14 }).setText(station.name))
      .addTo(mapRef.current);
  }, [mapReady, station, departures]);

  if (!TOKEN) {
    return (
      <div className="flex items-center justify-center h-full bg-gray-900 text-gray-400 text-sm">
        Harita yüklenemedi — <code className="ml-1">NEXT_PUBLIC_MAPBOX_TOKEN</code> eksik
      </div>
    );
  }

  return <div ref={containerRef} style={{ height: "100%", width: "100%" }} />;
}
