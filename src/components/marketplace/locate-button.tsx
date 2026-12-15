"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Crosshair, Loader2 } from "lucide-react";

/** Uses the browser's location (rounded to ~1km) to sort listings by distance. */
export function LocateButton({ action = "/near-me", className = "btn-primary" }: { action?: string; className?: string }) {
  const router = useRouter();
  const [state, setState] = useState<"idle" | "busy" | "error">("idle");
  const [msg, setMsg] = useState("");
  return (
    <div>
      <button
        type="button"
        className={className}
        disabled={state === "busy"}
        onClick={() => {
          if (!navigator.geolocation) {
            setState("error");
            setMsg("Your browser can't share location. Choose your county instead.");
            return;
          }
          setState("busy");
          navigator.geolocation.getCurrentPosition(
            (pos) => {
              const lat = pos.coords.latitude.toFixed(2);
              const lng = pos.coords.longitude.toFixed(2);
              setState("idle");
              router.push(`${action}?lat=${lat}&lng=${lng}&sort=nearest`);
            },
            () => {
              setState("error");
              setMsg("Location permission was denied or unavailable. Choose your county below instead.");
            },
            { enableHighAccuracy: false, timeout: 15000, maximumAge: 600000 },
          );
        }}
      >
        {state === "busy" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Crosshair className="h-4 w-4" />}
        {state === "busy" ? "Finding you…" : "Use my location"}
      </button>
      {state === "error" && <p className="mt-2 text-sm text-amber-200">{msg}</p>}
    </div>
  );
}
