"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function DashNav({ items }: { items: { href: string; label: string; badge?: number }[] }) {
  const path = usePathname();
  return (
    <nav className="-mx-4 flex gap-1 overflow-x-auto px-4 pb-1 lg:mx-0 lg:flex-col lg:px-0" aria-label="Dashboard">
      {items.map((i) => {
        const active = i.href === path || (i.href !== items[0].href && path.startsWith(i.href));
        return (
          <Link
            key={i.href}
            href={i.href}
            className={`flex shrink-0 items-center justify-between gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${active ? "bg-forest-700 text-white" : "text-charcoal hover:bg-white"}`}
          >
            {i.label}
            {!!i.badge && <span className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${active ? "bg-white text-forest-700" : "bg-earth-500 text-white"}`}>{i.badge}</span>}
          </Link>
        );
      })}
    </nav>
  );
}
