import { requireAdmin } from "@/lib/auth";
import Link from "next/link";
import { getRepo } from "@/lib/db";
import { timeAgo } from "@/lib/format";

export default async function AdminHome() {
  await requireAdmin(); // layouts and pages render in parallel: every page must guard itself
  const repo = await getRepo();
  const [s, pending, reports, enq] = await Promise.all([repo.stats(), repo.adminListings({ moderation: "pending" }), repo.listReports(), repo.allEnquiries()]);
  const tiles: [string, number, string][] = [
    ["Registered users", s.users, "/admin/users"],
    ["Sellers", s.sellers, "/admin/users?role=seller"],
    ["Live listings", s.activeListings, "/admin/listings?status=approved"],
    ["Awaiting approval", s.pendingListings, "/admin/listings?status=pending"],
    ["Open reports", s.openReports, "/admin/reports"],
    ["Enquiries", s.enquiries, "/admin/enquiries"],
    ["Unhandled messages", s.newMessages, "/admin/enquiries#messages"],
    ["Newsletter subscribers", s.subscribers, "/admin/enquiries#subscribers"],
  ];
  return (
    <div className="grid gap-6">
      <h1 className="text-3xl">Marketplace activity</h1>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {tiles.map(([l, v, h]) => (
          <Link key={l} href={h} className="card p-4 hover:shadow-md">
            <p className="font-display text-3xl">{v}</p>
            <p className="text-xs text-muted">{l}</p>
          </Link>
        ))}
      </div>
      <div className="grid gap-6 xl:grid-cols-3">
        <Panel title="Waiting for approval" href="/admin/listings?status=pending" items={pending.slice(0, 6).map((l) => [l.title, `${l.county} · ${timeAgo(l.createdAt)}`])} />
        <Panel title="Recent reports" href="/admin/reports" items={reports.filter((r) => r.status === "open").slice(0, 6).map((r) => [r.listingTitle ?? "Deleted listing", r.reason])} />
        <Panel title="Recent enquiries" href="/admin/enquiries" items={enq.slice(0, 6).map((e) => [e.name, `${e.kind}${e.listingTitle ? ` · ${e.listingTitle}` : ""}`])} />
      </div>
    </div>
  );
}

function Panel({ title, href, items }: { title: string; href: string; items: [string, string][] }) {
  return (
    <div className="card p-5">
      <div className="flex items-center justify-between"><h2 className="font-sans font-semibold">{title}</h2><Link href={href} className="text-sm font-semibold text-forest-700">Open →</Link></div>
      {items.length ? (
        <ul className="mt-3 divide-y divide-line text-sm">{items.map(([a, b], i) => <li key={i} className="py-2.5"><p className="truncate font-medium">{a}</p><p className="truncate text-xs text-muted">{b}</p></li>)}</ul>
      ) : <p className="mt-3 text-sm text-muted">Nothing here.</p>}
    </div>
  );
}
