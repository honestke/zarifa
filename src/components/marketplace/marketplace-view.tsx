import Link from "next/link";
import { ChevronLeft, ChevronRight, PackageSearch, X } from "lucide-react";
import { getRepo } from "@/lib/db";
import { categoryName } from "@/lib/catalog";
import { ksh } from "@/lib/format";
import { toSearch } from "@/lib/search-params";
import type { ListingQuery } from "@/lib/types";
import { ListingGrid } from "../listing-card";
import { Filters, SortSelect } from "./filters";
import { LazyListingsMapClient } from "./map-toggle";

/** Shared marketplace browser used by /marketplace, /categories/[slug] and /near-me. */
export async function MarketplaceView({ q, action, fixedCategory, showMap = false }: { q: ListingQuery; action: string; fixedCategory?: string; showMap?: boolean }) {
  const repo = await getRepo();
  const query = { ...q, category: fixedCategory ?? q.category };
  const [res, categories, mapRes] = await Promise.all([
    repo.searchListings(query),
    repo.listCategories(),
    showMap ? repo.searchListings({ ...query, page: 1, pageSize: 300 }) : null,
  ]);
  const pages = Math.max(1, Math.ceil(res.total / res.pageSize));
  const base = {
    q: q.q, category: fixedCategory ? undefined : q.category, county: q.county, subCounty: q.subCounty, town: q.town,
    minPrice: q.minPrice, maxPrice: q.maxPrice, availability: q.availability === "all" ? "all" : undefined,
    sort: q.sort === "newest" ? undefined : q.sort, lat: q.near?.lat, lng: q.near?.lng,
  };
  const chips: [string, string][] = [];
  if (q.q) chips.push(["q", `“${q.q}”`]);
  if (!fixedCategory && q.category) chips.push(["category", categoryName(q.category, categories)]);
  if (q.county) chips.push(["county", q.county]);
  if (q.subCounty) chips.push(["subCounty", q.subCounty]);
  if (q.town) chips.push(["town", q.town]);
  if (q.minPrice != null) chips.push(["minPrice", `From ${ksh(q.minPrice)}`]);
  if (q.maxPrice != null) chips.push(["maxPrice", `Up to ${ksh(q.maxPrice)}`]);

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[290px_1fr]">
      <aside>
        <Filters action={action} q={query} categories={categories} fixedCategory={fixedCategory} />
      </aside>
      <div className="min-w-0">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-muted" aria-live="polite">
            <span className="font-semibold text-charcoal">{res.total}</span> product{res.total === 1 ? "" : "s"} found
          </p>
          <SortSelect action={action} current={q.sort ?? "newest"} hasNear={!!q.near} />
        </div>
        {chips.length > 0 && (
          <div className="mb-5 flex flex-wrap gap-2">
            {chips.map(([k, label]) => (
              <Link
                key={k}
                href={`${action}${toSearch({ ...base, [k]: undefined, ...(k === "county" ? { subCounty: undefined } : {}) })}`}
                className="chip bg-white px-3 py-1.5 text-charcoal ring-1 ring-line hover:ring-forest-700"
              >
                {label} <X className="h-3 w-3" />
              </Link>
            ))}
          </div>
        )}
        {showMap && mapRes && mapRes.items.length > 0 && (
          <div className="mb-6">
            <LazyListingsMapClient
              you={q.near ?? null}
              points={mapRes.items.map((l) => ({
                id: l.id, lat: l.lat, lng: l.lng, title: l.title, subtitle: `${l.town}, ${l.county}`, href: `/products/${l.slug}`, price: `${ksh(l.price)} / ${l.unit}`,
              }))}
            />
          </div>
        )}
        {res.items.length ? (
          <ListingGrid items={res.items} />
        ) : (
          <div className="card grid place-items-center px-6 py-16 text-center">
            <PackageSearch className="h-10 w-10 text-forest-700" />
            <p className="mt-4 font-display text-2xl">No products match yet</p>
            <p className="mt-2 max-w-md text-sm text-muted">Try a nearby county, widen the price range, or tell us what you need and we&apos;ll help find a supplier.</p>
            <div className="mt-6 flex flex-wrap justify-center gap-2">
              <Link href={action} className="btn-light">Clear filters</Link>
              <Link href="/services?kind=bulk" className="btn-primary">Request a product</Link>
            </div>
          </div>
        )}
        {pages > 1 && (
          <nav className="mt-10 flex items-center justify-center gap-2" aria-label="Pagination">
            {res.page > 1 && (
              <Link className="btn-light" href={`${action}${toSearch({ ...base, page: res.page - 1 })}`}>
                <ChevronLeft className="h-4 w-4" /> Previous
              </Link>
            )}
            <span className="px-3 text-sm text-muted">Page {res.page} of {pages}</span>
            {res.page < pages && (
              <Link className="btn-light" href={`${action}${toSearch({ ...base, page: res.page + 1 })}`}>
                Next <ChevronRight className="h-4 w-4" />
              </Link>
            )}
          </nav>
        )}
      </div>
    </div>
  );
}
