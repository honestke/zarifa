"use client";

import dynamic from "next/dynamic";

export const LazyListingsMapClient = dynamic(() => import("../map/listings-map").then((m) => m.ListingsMap), {
  ssr: false,
  loading: () => <div className="h-[420px] animate-pulse rounded-[var(--radius-card)] bg-sand" />,
});
