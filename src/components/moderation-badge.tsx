import type { Listing } from "@/lib/types";

export function ModerationBadge({ l }: { l: Pick<Listing, "moderation" | "state"> }) {
  if (l.moderation === "pending") return <span className="chip shrink-0 bg-amber-100 text-amber-800">In review</span>;
  if (l.moderation === "rejected") return <span className="chip shrink-0 bg-red-100 text-red-800">Rejected</span>;
  if (l.moderation === "removed") return <span className="chip shrink-0 bg-red-100 text-red-800">Removed</span>;
  if (l.state === "paused") return <span className="chip shrink-0 bg-charcoal/10 text-charcoal">Paused</span>;
  if (l.state === "sold") return <span className="chip shrink-0 bg-charcoal text-white">Sold</span>;
  return <span className="chip shrink-0 bg-leaf-100 text-forest-700">Live</span>;
}
