"use client";

import Image from "next/image";
import { useState } from "react";

export function Gallery({ images, title }: { images: string[]; title: string }) {
  const [i, setI] = useState(0);
  return (
    <div>
      <div className="relative aspect-[4/3] overflow-hidden rounded-[var(--radius-card)] bg-sand">
        {images[i] && <Image src={images[i]} alt={`${title} — photo ${i + 1}`} fill priority sizes="(min-width:1024px) 55vw, 100vw" className="object-cover" />}
      </div>
      {images.length > 1 && (
        <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
          {images.map((src, j) => (
            <button
              key={src}
              type="button"
              onClick={() => setI(j)}
              aria-label={`Show photo ${j + 1}`}
              aria-current={i === j}
              className={`relative h-16 w-20 shrink-0 overflow-hidden rounded-xl ring-2 transition ${i === j ? "ring-forest-700" : "ring-transparent opacity-75 hover:opacity-100"}`}
            >
              <Image src={src} alt="" fill sizes="80px" className="object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
