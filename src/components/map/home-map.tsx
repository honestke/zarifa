"use client";

import dynamic from "next/dynamic";
import type { MapPoint } from "./listings-map";

const ListingsMap = dynamic(() => import("./listings-map").then((m) => m.ListingsMap), {
  ssr: false,
  loading: () => <div className="h-[420px] animate-pulse rounded-[var(--radius-card)] bg-white/10" />,
});

export function HomeMap({ points }: { points: MapPoint[] }) {
  return <ListingsMap points={points} className="h-[380px] sm:h-[440px]" />;
}

export { ListingsMap as LazyListingsMap };
