import { requireAdmin } from "@/lib/auth";
import Image from "next/image";
import Link from "next/link";
import { getRepo } from "@/lib/db";
import { ksh, sellerName, timeAgo } from "@/lib/format";
import { moderateListingAction, toggleFeaturedAction } from "@/app/actions/admin";
import { ModerationBadge } from "@/components/moderation-badge";
import type { Moderation } from "@/lib/types";

const TABS: [Moderation | "all", string][] = [["pending", "Pending"], ["approved", "Approved"], ["rejected", "Rejected"], ["removed", "Removed"], ["all", "All"]];

export default async function AdminListings(props: PageProps<"/admin/listings">) {
  await requireAdmin(); // layouts and pages render in parallel: every page must guard itself
  const sp = await props.searchParams;
  const status = (TABS.find(([k]) => k === sp.status)?.[0] ?? "pending") as Moderation | "all";
  const q = typeof sp.q === "string" ? sp.q : "";
  const list = await (await getRepo()).adminListings({ moderation: status, q });
  return (
    <div>
      <h1 className="text-3xl">Listings & moderation</h1>
      <div className="mt-4 flex flex-wrap items-center gap-2">
        {TABS.map(([k, l]) => (
          <Link key={k} href={`/admin/listings?status=${k}`} className={`chip px-3 py-1.5 ${status === k ? "bg-forest-700 text-white" : "bg-white ring-1 ring-line"}`}>{l}</Link>
        ))}
        <form className="ml-auto flex gap-2"><input type="hidden" name="status" value={status} /><input name="q" defaultValue={q} placeholder="Search title or county" className="field !py-2" /><button className="btn-light btn-sm">Search</button></form>
      </div>
      {list.length === 0 ? <p className="card mt-6 p-8 text-center text-sm text-muted">No listings in this view.</p> : (
        <ul className="mt-6 grid gap-3">
          {list.map((l) => (
            <li key={l.id} className="card p-4">
              <div className="flex gap-4">
                <div className="relative h-20 w-24 shrink-0 overflow-hidden rounded-lg bg-sand">{l.images[0] && <Image src={l.images[0]} alt="" fill sizes="96px" className="object-cover" />}</div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <Link href={`/products/${l.slug}`} target="_blank" className="font-semibold hover:text-forest-700">{l.title}</Link>
                    <div className="flex gap-1.5">{l.isSample && <span className="chip bg-earth-100 text-earth-600">Sample</span>}{l.featured && <span className="chip bg-leaf-100 text-forest-700">Featured</span>}<ModerationBadge l={l} /></div>
                  </div>
                  <p className="text-xs text-muted">{ksh(l.price)} / {l.unit} · {l.town}, {l.county} · by {sellerName(l.seller)}{l.seller?.verified ? " (verified)" : ""} · {timeAgo(l.createdAt)}</p>
                  <p className="mt-1 line-clamp-2 text-sm text-charcoal/80">{l.description}</p>
                </div>
              </div>
              <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-line pt-3">
                <form action={moderateListingAction} className="flex flex-1 flex-wrap items-center gap-2">
                  <input type="hidden" name="id" value={l.id} />
                  <input name="note" placeholder="Note to seller (optional)" defaultValue={l.moderationNote ?? ""} className="field !w-auto min-w-48 flex-1 !py-1.5 text-sm" />
                  {l.moderation !== "approved" && <button name="moderation" value="approved" className="btn-primary btn-sm">Approve</button>}
                  {l.moderation !== "rejected" && <button name="moderation" value="rejected" className="btn-light btn-sm">Reject</button>}
                  {l.moderation !== "removed" && <button name="moderation" value="removed" className="btn-danger btn-sm">Remove</button>}
                </form>
                {l.moderation === "approved" && (
                  <form action={toggleFeaturedAction}>
                    <input type="hidden" name="id" value={l.id} />
                    <input type="hidden" name="featured" value={String(!l.featured)} />
                    <button className="btn-light btn-sm">{l.featured ? "Unfeature" : "Feature on homepage"}</button>
                  </form>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
