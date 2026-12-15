"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { SlidersHorizontal, Loader2 } from "lucide-react";
import type { Category, ListingQuery } from "@/lib/types";
import { LocationFields } from "../forms/location-fields";

/**
 * Marketplace filters. A plain GET form (works without JS); with JS, select
 * changes apply instantly via client navigation.
 */
export function Filters({
  action,
  q,
  categories,
  fixedCategory,
}: {
  action: string;
  q: ListingQuery;
  categories: Category[];
  fixedCategory?: string;
}) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [open, setOpen] = useState(false);

  function apply(form: HTMLFormElement, changed?: string) {
    const fd = new FormData(form);
    if (changed === "county") fd.delete("subCounty");
    const p = new URLSearchParams();
    for (const [k, v] of fd) if (typeof v === "string" && v.trim() !== "") p.set(k, v.trim());
    p.delete("page");
    start(() => router.push(`${action}${p.size ? `?${p}` : ""}`, { scroll: false }));
  }

  const body = (
    <form
      action={action}
      onSubmit={(e) => {
        e.preventDefault();
        apply(e.currentTarget);
      }}
      onChange={(e) => {
        const t = e.target as HTMLElement;
        if (t.tagName === "SELECT" || (t as HTMLInputElement).type === "radio") apply(e.currentTarget, (t as HTMLSelectElement).name);
      }}
      className="grid gap-5"
    >
      {q.near && (
        <>
          <input type="hidden" name="lat" value={q.near.lat} />
          <input type="hidden" name="lng" value={q.near.lng} />
        </>
      )}
      <div>
        <label htmlFor="f-q" className="field-label">Search</label>
        <input id="f-q" name="q" defaultValue={q.q} className="field" placeholder="Product name…" />
      </div>
      {!fixedCategory && (
        <div>
          <label htmlFor="f-cat" className="field-label">Category</label>
          <select id="f-cat" name="category" defaultValue={q.category ?? ""} className="field">
            <option value="">All categories</option>
            {categories.map((c) => (
              <option key={c.slug} value={c.slug}>{c.name}</option>
            ))}
          </select>
        </div>
      )}
      <LocationFields compact county={q.county} subCounty={q.subCounty} town={q.town} allLabel="All counties" />
      <fieldset>
        <legend className="field-label">Price (KSh)</legend>
        <div className="flex items-center gap-2">
          <input name="minPrice" type="number" min={0} inputMode="numeric" defaultValue={q.minPrice} placeholder="Min" className="field" aria-label="Minimum price" />
          <span className="text-muted">–</span>
          <input name="maxPrice" type="number" min={0} inputMode="numeric" defaultValue={q.maxPrice} placeholder="Max" className="field" aria-label="Maximum price" />
        </div>
      </fieldset>
      <fieldset>
        <legend className="field-label">Availability</legend>
        <div className="grid grid-cols-2 gap-2">
          {[["available", "Available now"], ["all", "Include sold"]].map(([v, l]) => (
            <label key={v} className="flex cursor-pointer items-center gap-2 rounded-xl border border-line bg-white px-3 py-2.5 text-sm has-[:checked]:border-forest-700 has-[:checked]:bg-leaf-50">
              <input type="radio" name="availability" value={v} defaultChecked={(q.availability ?? "available") === v} className="accent-forest-700" />
              {l}
            </label>
          ))}
        </div>
      </fieldset>
      <input type="hidden" name="sort" value={q.sort ?? "newest"} />
      <div className="flex gap-2">
        <button className="btn-primary flex-1" disabled={pending}>
          {pending && <Loader2 className="h-4 w-4 animate-spin" />} Apply filters
        </button>
        <a href={action} className="btn-light">Reset</a>
      </div>
    </form>
  );

  return (
    <>
      <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} className="card flex w-full items-center justify-between p-4 font-semibold lg:hidden">
        <span className="flex items-center gap-2"><SlidersHorizontal className="h-4 w-4" /> Filters</span>
        <span className="text-sm font-normal text-muted">{open ? "Hide" : "Show"}</span>
      </button>
      <div className={`card mt-3 p-5 lg:sticky lg:top-24 lg:mt-0 lg:block ${open ? "" : "hidden"}`}>{body}</div>
      {pending && <div className="fixed inset-x-0 top-0 z-[60] h-0.5 animate-pulse bg-leaf-500" />}
    </>
  );
}

export function SortSelect({ action, current, hasNear }: { action: string; current: string; hasNear: boolean }) {
  const router = useRouter();
  return (
    <label className="flex items-center gap-2 text-sm">
      <span className="text-muted">Sort</span>
      <select
        className="field !w-auto !py-2"
        value={current}
        onChange={(e) => {
          const p = new URLSearchParams(window.location.search);
          p.set("sort", e.target.value);
          p.delete("page");
          router.push(`${action}?${p}`, { scroll: false });
        }}
      >
        <option value="newest">Newest first</option>
        <option value="price-asc">Price: low to high</option>
        <option value="price-desc">Price: high to low</option>
        {hasNear && <option value="nearest">Nearest to me</option>}
      </select>
    </label>
  );
}
