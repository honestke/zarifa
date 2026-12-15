"use client";

import { useSyncExternalStore } from "react";
import { Heart } from "lucide-react";

/** Saved/favourite products, kept on the device so buyers don't need an account. */
const KEY = "zarifa:saved";
const listeners = new Set<() => void>();
let cache: string[] | null = null;
const EMPTY: string[] = [];

function read(): string[] {
  if (cache) return cache;
  try {
    cache = JSON.parse(localStorage.getItem(KEY) ?? "[]");
  } catch {
    cache = [];
  }
  return cache!;
}

function write(ids: string[]) {
  cache = ids;
  localStorage.setItem(KEY, JSON.stringify(ids));
  listeners.forEach((l) => l());
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY) {
      cache = null;
      cb();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", onStorage);
  };
}

export function useSaved() {
  return useSyncExternalStore(subscribe, read, () => EMPTY);
}

export function toggleSaved(id: string) {
  const ids = read();
  write(ids.includes(id) ? ids.filter((x) => x !== id) : [id, ...ids]);
}

export function SaveButton({ id, variant = "icon" }: { id: string; variant?: "icon" | "full" }) {
  const saved = useSaved().includes(id);
  if (variant === "full")
    return (
      <button type="button" onClick={() => toggleSaved(id)} className="btn-light" aria-pressed={saved}>
        <Heart className={`h-4 w-4 ${saved ? "fill-earth-500 text-earth-500" : ""}`} />
        {saved ? "Saved" : "Save"}
      </button>
    );
  return (
    <button
      type="button"
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        toggleSaved(id);
      }}
      aria-pressed={saved}
      aria-label={saved ? "Remove from saved" : "Save product"}
      className="grid h-9 w-9 place-items-center rounded-full bg-white/95 shadow-sm ring-1 ring-black/5 transition hover:scale-105"
    >
      <Heart className={`h-[18px] w-[18px] ${saved ? "fill-earth-500 text-earth-500" : "text-charcoal"}`} />
    </button>
  );
}
