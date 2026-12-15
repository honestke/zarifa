import { Search, MapPin } from "lucide-react";
import { COUNTY_NAMES } from "@/lib/kenya";

/** Plain GET form: works without JavaScript and on slow connections. */
export function SearchBar({ q = "", county = "", compact = false }: { q?: string; county?: string; compact?: boolean }) {
  return (
    <form
      action="/marketplace"
      role="search"
      className={`flex flex-col gap-2 rounded-2xl bg-white p-2 shadow-[0_10px_40px_-15px_rgba(15,46,29,0.35)] ring-1 ring-line sm:flex-row sm:items-center sm:rounded-full ${compact ? "" : "sm:p-2.5"}`}
    >
      <label className="flex flex-1 items-center gap-2 px-3">
        <Search className="h-5 w-5 shrink-0 text-forest-700" />
        <span className="sr-only">What are you looking for?</span>
        <input name="q" defaultValue={q} placeholder="Search maize, potatoes, eggs, tractors…" className="min-h-11 w-full bg-transparent outline-none placeholder:text-muted/70" />
      </label>
      <label className="flex items-center gap-2 border-line px-3 sm:w-52 sm:border-l">
        <MapPin className="h-5 w-5 shrink-0 text-forest-700" />
        <span className="sr-only">County</span>
        <select name="county" defaultValue={county} className="min-h-11 w-full bg-transparent outline-none">
          <option value="">All counties</option>
          {COUNTY_NAMES.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
      </label>
      <button className="btn-primary sm:!px-7">Search</button>
    </form>
  );
}
