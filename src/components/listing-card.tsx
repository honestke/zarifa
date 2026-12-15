import Image from "next/image";
import Link from "next/link";
import { BadgeCheck, MapPin } from "lucide-react";
import { ksh, sellerName, timeAgo } from "@/lib/format";
import type { ListingWithSeller } from "@/lib/types";
import { SaveButton } from "./saved-store";

export function SampleBadge({ className = "" }: { className?: string }) {
  return (
    <span className={`chip bg-earth-100 text-earth-600 ring-1 ring-earth-500/20 ${className}`} title="Demonstration listing, not real stock">
      Sample listing
    </span>
  );
}

export function StateBadge({ state }: { state: string }) {
  if (state === "available") return <span className="chip bg-leaf-100 text-forest-700">Available</span>;
  if (state === "sold") return <span className="chip bg-charcoal/10 text-charcoal">Sold out</span>;
  return <span className="chip bg-amber-100 text-amber-800">Paused</span>;
}

export function ListingCard({ l, priority = false }: { l: ListingWithSeller; priority?: boolean }) {
  return (
    <Link
      href={`/products/${l.slug}`}
      className="group card flex flex-col overflow-hidden transition hover:-translate-y-0.5 hover:shadow-[0_12px_30px_-12px_rgba(15,46,29,0.25)]"
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-sand">
        {l.images[0] && (
          <Image
            src={l.images[0]}
            alt={l.title}
            fill
            priority={priority}
            sizes="(min-width:1280px) 300px, (min-width:768px) 33vw, 50vw"
            className="object-cover transition duration-500 group-hover:scale-[1.04]"
          />
        )}
        <div className="absolute top-3 right-3">
          <SaveButton id={l.id} />
        </div>
        <div className="absolute bottom-3 left-3 flex gap-1.5">
          {l.isSample && <SampleBadge className="bg-white/95" />}
          {l.state === "sold" && <span className="chip bg-charcoal text-white">Sold out</span>}
        </div>
      </div>
      <div className="flex flex-1 flex-col p-4">
        <p className="flex items-center gap-1 text-xs text-muted">
          <MapPin className="h-3.5 w-3.5 text-forest-700" />
          {l.town}, {l.county}
        </p>
        <h3 className="mt-1.5 line-clamp-2 font-sans text-[15px] font-semibold leading-snug text-charcoal group-hover:text-forest-700">
          {l.title}
        </h3>
        <p className="mt-2 text-lg font-bold text-forest-800">
          {ksh(l.price)} <span className="text-sm font-medium text-muted">/ {l.unit}</span>
        </p>
        <div className="mt-auto flex items-center justify-between gap-2 border-t border-line/70 pt-3 text-xs text-muted">
          <span className="flex min-w-0 items-center gap-1 truncate">
            <span className="truncate">{sellerName(l.seller)}</span>
            {l.seller?.verified && <BadgeCheck className="h-3.5 w-3.5 shrink-0 text-forest-700" aria-label="Verified seller" />}
          </span>
          <span className="shrink-0">{timeAgo(l.createdAt)}</span>
        </div>
      </div>
    </Link>
  );
}

export function ListingGrid({ items }: { items: ListingWithSeller[] }) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 xl:grid-cols-4">
      {items.map((l, i) => (
        <ListingCard key={l.id} l={l} priority={i < 4} />
      ))}
    </div>
  );
}
