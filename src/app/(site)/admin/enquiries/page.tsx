import { requireAdmin } from "@/lib/auth";
import { getRepo } from "@/lib/db";
import { displayPhone, timeAgo } from "@/lib/format";
import { messageHandledAction } from "@/app/actions/admin";
import { setEnquiryStatusAction } from "@/app/actions/enquiries";

export default async function AdminEnquiries() {
  await requireAdmin(); // layouts and pages render in parallel: every page must guard itself
  const repo = await getRepo();
  const [enq, msgs, subs] = await Promise.all([repo.allEnquiries(), repo.listContactMessages(), repo.listSubscribers()]);
  const general = enq.filter((e) => e.kind !== "listing");
  const listing = enq.filter((e) => e.kind === "listing");
  return (
    <div className="grid gap-10">
      <section>
        <h1 className="text-3xl">Enquiries & messages</h1>
        <h2 className="mt-6 font-sans text-lg font-semibold">Bulk, logistics, partnership & service enquiries ({general.length})</h2>
        <EnquiryList items={general} />
      </section>
      <section>
        <h2 className="font-sans text-lg font-semibold">Buyer → seller enquiries ({listing.length})</h2>
        <p className="text-sm text-muted">Monitored for abuse. Sellers manage these from their dashboard.</p>
        <EnquiryList items={listing} />
      </section>
      <section id="messages">
        <h2 className="font-sans text-lg font-semibold">Contact form messages ({msgs.length})</h2>
        <ul className="mt-3 grid gap-3">
          {msgs.map((m) => (
            <li key={m.id} className={`card p-4 ${m.handled ? "opacity-70" : ""}`}>
              <p className="flex flex-wrap justify-between gap-2 text-sm"><span className="font-semibold">{m.subject} — {m.name}</span><span className="text-xs text-muted">{timeAgo(m.createdAt)}</span></p>
              <p className="text-xs text-muted">{[m.email, m.phone && displayPhone(m.phone)].filter(Boolean).join(" · ")}</p>
              <p className="mt-2 whitespace-pre-line text-sm">{m.message}</p>
              <form action={messageHandledAction} className="mt-2"><input type="hidden" name="id" value={m.id} /><input type="hidden" name="handled" value={String(!m.handled)} /><button className="btn-light btn-sm">{m.handled ? "Mark unhandled" : "Mark handled"}</button></form>
            </li>
          ))}
          {msgs.length === 0 && <li className="text-sm text-muted">No messages.</li>}
        </ul>
      </section>
      <section id="subscribers">
        <h2 className="font-sans text-lg font-semibold">Newsletter subscribers ({subs.length})</h2>
        {subs.length ? <textarea readOnly className="field mt-3 font-mono text-xs" rows={Math.min(10, subs.length + 1)} value={subs.map((s) => s.email).join("\n")} aria-label="Subscriber emails" /> : <p className="mt-2 text-sm text-muted">None yet.</p>}
      </section>
    </div>
  );
}

function EnquiryList({ items }: { items: Awaited<ReturnType<Awaited<ReturnType<typeof getRepo>>["allEnquiries"]>> }) {
  if (!items.length) return <p className="mt-3 text-sm text-muted">None yet.</p>;
  return (
    <ul className="mt-3 grid gap-3">
      {items.map((e) => (
        <li key={e.id} className="card p-4">
          <p className="flex flex-wrap justify-between gap-2 text-sm"><span className="font-semibold"><span className="chip mr-2 bg-sand capitalize">{e.kind}</span>{e.name}{e.listingTitle ? ` → ${e.listingTitle}` : ""}</span><span className="text-xs text-muted">{timeAgo(e.createdAt)}</span></p>
          <p className="text-xs text-muted">{displayPhone(e.phone)}{e.email ? ` · ${e.email}` : ""}{e.quantity ? ` · qty: ${e.quantity}` : ""}</p>
          <p className="mt-2 whitespace-pre-line text-sm">{e.message}</p>
          <form action={setEnquiryStatusAction} className="mt-2 flex gap-2">
            <input type="hidden" name="id" value={e.id} />
            <select name="status" defaultValue={e.status} className="field !w-auto !py-1 text-sm" aria-label="Status"><option value="new">New</option><option value="read">Read</option><option value="replied">Replied</option><option value="closed">Closed</option></select>
            <button className="btn-light btn-sm">Update</button>
          </form>
        </li>
      ))}
    </ul>
  );
}
