"use client";

import { useEffect, useRef } from "react";
import "leaflet/dist/leaflet.css";

/** Click/tap the map to set an approximate trading location. */
export function PinPicker({ lat, lng, onChange }: { lat: number; lng: number; onChange: (lat: number, lng: number) => void }) {
  const el = useRef<HTMLDivElement>(null);
  const map = useRef<import("leaflet").Map | null>(null);
  const marker = useRef<import("leaflet").Marker | null>(null);
  const cb = useRef(onChange);
  useEffect(() => {
    cb.current = onChange;
  }, [onChange]);

  useEffect(() => {
    let cancelled = false;
    import("leaflet").then((L) => {
      if (cancelled || !el.current || map.current) return;
      map.current = L.map(el.current, { scrollWheelZoom: false }).setView([lat, lng], 10);
      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 16,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      }).addTo(map.current);
      const icon = L.divIcon({
        className: "",
        html: '<span style="display:block;width:22px;height:22px;border-radius:999px;background:#b5804b;border:3px solid #fff;box-shadow:0 2px 8px rgba(0,0,0,.4)"></span>',
        iconSize: [22, 22],
        iconAnchor: [11, 11],
      });
      marker.current = L.marker([lat, lng], { icon, draggable: true }).addTo(map.current);
      marker.current.on("dragend", () => {
        const p = marker.current!.getLatLng();
        cb.current(p.lat, p.lng);
      });
      map.current.on("click", (e) => {
        marker.current!.setLatLng(e.latlng);
        cb.current(e.latlng.lat, e.latlng.lng);
      });
    });
    return () => {
      cancelled = true;
      map.current?.remove();
      map.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Recentre when the county changes.
  useEffect(() => {
    if (!map.current || !marker.current) return;
    const cur = marker.current.getLatLng();
    if (Math.abs(cur.lat - lat) > 0.001 || Math.abs(cur.lng - lng) > 0.001) {
      marker.current.setLatLng([lat, lng]);
      map.current.setView([lat, lng], 10);
    }
  }, [lat, lng]);

  return <div ref={el} className="z-0 h-64 w-full overflow-hidden rounded-xl border border-line bg-sand" aria-label="Map: tap to set your trading location" />;
}
