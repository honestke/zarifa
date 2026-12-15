import { requireAdmin } from "@/lib/auth";
import Link from "next/link";
import { getRepo } from "@/lib/db";
import { timeAgo } from "@/lib/format";
import { moderateListingAction, reportStatusAction } from "@/app/actions/admin";

export default async function AdminReports() {
  await requireAdmin(); // layouts and pages render in parallel: every page must guard itself
  const reports = await (await getRepo()).listReports();
  return (
    <div>
      <h1 className="text-3xl">Reported listings</h1>
      <p className="mt-1 text-sm text-muted">Reports from buyers about misleading, fraudulent or inappropriate listings.</p>
      {reports.length === 0 ? <p className="card mt-6 p-8 text-center text-sm text-muted">No reports.</p> : (
        <ul className="mt-6 grid gap-3">
          {reports.map((r) => (
            <li key={r.id} className={`card p-5 ${r.status === "open" ? "!border-red-200" : "opacity-75"}`}>
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <p className="font-semibold">{r.reason}</p>
                  <p className="text-xs text-muted">{r.listingSlug ? <Link href={`/products/${r.listingSlug}`} target="_blank" className="underline">{r.listingTitle}</Link> : "Listing deleted"} · {timeAgo(r.createdAt)} · {r.reporterId ? "signed-in user" : "anonymous"}</p>
                </div>
                <span className="chip bg-sand capitalize">{r.status}</span>
              </div>
              {r.details && <p className="mt-2 text-sm">{r.details}</p>}
              <div className="mt-3 flex flex-wrap gap-2">
                {r.listingSlug && (
                  <form action={moderateListingAction}>
                    <input type="hidden" name="id" value={r.listingId} /><input type="hidden" name="note" value={`Removed after report: ${r.reason}`} />
                    <button name="moderation" value="removed" className="btn-danger btn-sm">Remove listing</button>
                  </form>
                )}
                {(["resolved", "dismissed", "open"] as const).filter((s) => s !== r.status).map((s) => (
                  <form key={s} action={reportStatusAction}><input type="hidden" name="id" value={r.id} /><input type="hidden" name="status" value={s} /><button className="btn-light btn-sm capitalize">{s === "open" ? "Reopen" : `Mark ${s}`}</button></form>
                ))}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
