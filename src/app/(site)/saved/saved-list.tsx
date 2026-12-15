"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Heart } from "lucide-react";
import { useSaved } from "@/components/saved-store";
import { ListingCard } from "@/components/listing-card";
import type { ListingWithSeller } from "@/lib/types";

export function SavedList() {
  const ids = useSaved();
  const [data, setData] = useState<{ key: string; items: ListingWithSeller[] } | null>(null);
  const key = ids.join(",");
  const items = !key ? [] : data?.key === key ? data.items : null;
  useEffect(() => {
    if (!key) return;
    let live = true;
    fetch(`/api/listings?ids=${encodeURIComponent(key)}`)
      .then((r) => r.json())
      .then((d) => live && setData({ key, items: d.items }))
      .catch(() => live && setData({ key, items: [] }));
    return () => {
      live = false;
    };
  }, [key]);

  if (items === null)
    return (
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {Array.from({ length: Math.min(ids.length || 4, 8) }).map((_, i) => (
          <div key={i} className="aspect-[3/4] animate-pulse rounded-[var(--radius-card)] bg-sand" />
        ))}
      </div>
    );
  if (!items.length)
    return (
      <div className="card grid place-items-center px-6 py-16 text-center">
        <Heart className="h-10 w-10 text-forest-700" />
        <p className="mt-4 font-display text-2xl">Nothing saved yet</p>
        <p className="mt-2 text-sm text-muted">Tap the heart on any product to keep it here.</p>
        <Link href="/marketplace" className="btn-primary mt-6">Explore Marketplace</Link>
      </div>
    );
  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 xl:grid-cols-4">
      {items.map((l) => <ListingCard key={l.id} l={l} />)}
    </div>
  );
}
