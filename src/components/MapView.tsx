"use client";

import { useEffect, useRef, useState } from "react";
import maplibregl from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import type { Stop, Departure } from "@/types/transport";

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
  const mapRef = useRef<maplibregl.Map | null>(null);
  const markerRef = useRef<maplibregl.Marker | null>(null);
  const [mapReady, setMapReady] = useState(false);

  /* Init map once */
  useEffect(() => {
    if (!containerRef.current) return;
    const map = new maplibregl.Map({
      container: containerRef.current,
      style: "https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json",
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

  /* flyTo + marker with pulse ring */
  useEffect(() => {
    if (!mapReady || !mapRef.current || !station) return;
    const { longitude, latitude } = station.location;

    mapRef.current.flyTo({ center: [longitude, latitude], zoom: 14 });

    if (markerRef.current) markerRef.current.remove();

    const color = getPinColor(departures);

    /* Wrapper */
    const wrapper = document.createElement("div");
    wrapper.style.cssText =
      "position:relative;width:32px;height:32px;display:flex;align-items:center;justify-content:center;";

    /* Pulse ring */
    const ring = document.createElement("div");
    ring.style.cssText = `
      position:absolute;
      width:32px;height:32px;border-radius:50%;
      background:${color};
      opacity:0.3;
      animation:pin-pulse 2s ease-out infinite;
    `;

    /* Core dot */
    const dot = document.createElement("div");
    dot.style.cssText = `
      position:relative;
      width:16px;height:16px;border-radius:50%;
      background:${color};
      border:2px solid rgba(255,255,255,0.9);
      box-shadow:0 2px 8px rgba(0,0,0,0.6);
    `;

    wrapper.appendChild(ring);
    wrapper.appendChild(dot);

    markerRef.current = new maplibregl.Marker({ element: wrapper })
      .setLngLat([longitude, latitude])
      .setPopup(new maplibregl.Popup({ offset: 20 }).setText(station.name))
      .addTo(mapRef.current);
  }, [mapReady, station, departures]);

  return (
    <div style={{ height: "100%", width: "100%" }}>
      <div ref={containerRef} style={{ height: "100%", width: "100%" }} />
    </div>
  );
}
