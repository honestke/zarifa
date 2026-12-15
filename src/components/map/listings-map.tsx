"use client";

import { useEffect, useRef } from "react";
import "leaflet/dist/leaflet.css";

export type MapPoint = { id: string; lat: number; lng: number; title: string; subtitle: string; href: string; price: string };

/**
 * OpenStreetMap-based map of approximate seller locations. Points are already
 * rounded to ~1km server-side; markers show trading areas, not addresses.
 */
export function ListingsMap({
  points,
  center,
  zoom = 6,
  className = "h-[420px]",
  you,
}: {
  points: MapPoint[];
  center?: [number, number];
  zoom?: number;
  className?: string;
  you?: { lat: number; lng: number } | null;
}) {
  const el = useRef<HTMLDivElement>(null);
  const map = useRef<import("leaflet").Map | null>(null);
  const layer = useRef<import("leaflet").LayerGroup | null>(null);
  const L = useRef<typeof import("leaflet") | null>(null);

  function draw() {
    const mod = L.current;
    if (!mod || !map.current || !layer.current) return;
    layer.current.clearLayers();
    const icon = mod.divIcon({
      className: "",
      html: '<span style="display:block;width:18px;height:18px;border-radius:999px;background:#1f6b3a;border:3px solid #fff;box-shadow:0 2px 6px rgba(0,0,0,.35)"></span>',
      iconSize: [18, 18],
      iconAnchor: [9, 9],
    });
    const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);
    const bounds: [number, number][] = [];
    for (const p of points) {
      bounds.push([p.lat, p.lng]);
      mod
        .marker([p.lat, p.lng], { icon, title: p.title })
        .bindPopup(
          `<a href="${esc(p.href)}" style="font-weight:600;color:#14432a">${esc(p.title)}</a><br/><span style="color:#1f6b3a;font-weight:700">${esc(p.price)}</span><br/><span style="color:#5b655f">${esc(p.subtitle)}</span>`,
        )
        .addTo(layer.current);
    }
    if (you) {
      mod
        .circleMarker([you.lat, you.lng], { radius: 9, color: "#b5804b", fillColor: "#b5804b", fillOpacity: 0.9, weight: 3 })
        .bindTooltip("You are here")
        .addTo(layer.current);
      bounds.push([you.lat, you.lng]);
    }
    if (!center && bounds.length > 1) map.current.fitBounds(bounds, { padding: [40, 40], maxZoom: 10 });
    else if (center) map.current.setView(center, zoom);
  }
  useEffect(() => {
    let cancelled = false;
    import("leaflet").then((mod) => {
      if (cancelled || !el.current || map.current) return;
      L.current = mod;
      map.current = mod.map(el.current, { scrollWheelZoom: false, zoomControl: true }).setView(center ?? [0.2, 37.9], zoom);
      mod
        .tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
          maxZoom: 17,
          attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        })
        .addTo(map.current);
      layer.current = mod.layerGroup().addTo(map.current);
      draw();
    });
    return () => {
      cancelled = true;
      map.current?.remove();
      map.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(draw);



  return <div ref={el} className={`z-0 w-full overflow-hidden rounded-[var(--radius-card)] border border-line bg-sand ${className}`} role="region" aria-label="Map of product locations" />;
}
