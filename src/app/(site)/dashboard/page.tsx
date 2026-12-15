import Link from "next/link";
import { BadgeCheck, Eye, Inbox, Package, PlusCircle, ShieldQuestion } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { getRepo } from "@/lib/db";
import { ksh, sellerName, timeAgo } from "@/lib/format";
import { requestVerificationAction } from "@/app/actions/account";
import { ModerationBadge } from "@/components/moderation-badge";

export default async function DashboardPage(props: PageProps<"/dashboard">) {
  const user = await requireUser();
  const repo = await getRepo();
  const p = user.profile;
  const welcome = (await props.searchParams).welcome;

  if (p.role === "buyer") {
    const enq = await repo.buyerEnquiries(user.id);
    return (
      <div className="grid gap-6">
        <h1 className="text-3xl">Hello, {p.displayName.split(" ")[0]}</h1>
        <div className="grid gap-4 sm:grid-cols-3">
          <Link href="/marketplace" className="card p-5 hover:shadow-md"><Package className="h-6 w-6 text-forest-700" /><p className="mt-3 font-semibold">Browse marketplace</p></Link>
          <Link href="/saved" className="card p-5 hover:shadow-md"><Eye className="h-6 w-6 text-forest-700" /><p className="mt-3 font-semibold">Saved products</p></Link>
          <Link href="/dashboard/enquiries" className="card p-5 hover:shadow-md"><Inbox className="h-6 w-6 text-forest-700" /><p className="mt-3 font-semibold">{enq.length} enquiries sent</p></Link>
        </div>
        <div className="card flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
          <div><p className="text-xl font-semibold">Have something to sell?</p><p className="text-sm text-muted">Switch to a seller account to publish products.</p></div>
          <Link href="/sell" className="btn-primary">Start selling</Link>
        </div>
      </div>
    );
  }

  const [listings, enquiries] = await Promise.all([repo.sellerListings(user.id), repo.sellerEnquiries(user.id)]);
  const active = listings.filter((l) => l.moderation === "approved" && l.state === "available").length;
  const views = listings.reduce((a, l) => a + l.views, 0);
  const pending = listings.filter((l) => l.moderation === "pending").length;
  const newEnq = enquiries.filter((e) => e.status === "new").length;
  const incomplete = !p.county || (!p.phone && !p.whatsapp);

  return (
    <div className="grid gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm text-muted">Seller dashboard</p>
          <h1 className="flex items-center gap-2 text-3xl">{sellerName(p)} {p.verified && <BadgeCheck className="h-6 w-6 text-forest-700" />}</h1>
        </div>
        <Link href="/dashboard/listings/new" className="btn-primary"><PlusCircle className="h-4 w-4" /> Publish product</Link>
      </div>
      {welcome && <p className="rounded-xl bg-leaf-100 px-4 py-3 text-sm text-forest-800">Welcome to Zarifa! Complete your profile, then publish your first product.</p>}
      {incomplete && (
        <Link href="/dashboard/profile" className="rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-900 ring-1 ring-amber-200 hover:bg-amber-100">
          Add your location and a phone or WhatsApp number so buyers can reach you →
        </Link>
      )}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="Active listings" value={active} icon={Package} />
        <Stat label="Product views" value={views} icon={Eye} />
        <Stat label="Buyer enquiries" value={enquiries.length} sub={newEnq ? `${newEnq} new` : undefined} icon={Inbox} href="/dashboard/enquiries" />
        <Stat label="Awaiting review" value={pending} icon={ShieldQuestion} />
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <div className="card p-5">
          <div className="flex items-center justify-between"><h2 className="font-sans text-lg font-semibold">Recently published</h2><Link href="/dashboard/listings" className="text-sm font-semibold text-forest-700">All →</Link></div>
          {listings.length ? (
            <ul className="mt-4 divide-y divide-line">
              {listings.slice(0, 5).map((l) => (
                <li key={l.id} className="flex items-center justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <Link href={`/products/${l.slug}`} className="block truncate font-medium hover:text-forest-700">{l.title}</Link>
                    <p className="text-xs text-muted">{ksh(l.price)} / {l.unit} · {l.views} views · {timeAgo(l.createdAt)}</p>
                  </div>
                  <ModerationBadge l={l} />
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-4 text-sm text-muted">No products yet. <Link href="/dashboard/listings/new" className="font-semibold text-forest-700">Publish your first one</Link>.</p>
          )}
        </div>
        <div className="card p-5">
          <div className="flex items-center justify-between"><h2 className="font-sans text-lg font-semibold">Latest enquiries</h2><Link href="/dashboard/enquiries" className="text-sm font-semibold text-forest-700">All →</Link></div>
          {enquiries.length ? (
            <ul className="mt-4 divide-y divide-line">
              {enquiries.slice(0, 5).map((e) => (
                <li key={e.id} className="py-3">
                  <p className="flex items-center justify-between gap-2 text-sm"><span className="font-medium">{e.name}</span><span className="text-xs text-muted">{timeAgo(e.createdAt)}</span></p>
                  <p className="truncate text-xs text-muted">{e.listingTitle ?? "General"} — {e.message}</p>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-4 text-sm text-muted">Enquiries from buyers will appear here.</p>
          )}
        </div>
      </div>

      <div className="card grid gap-4 p-5 sm:grid-cols-[1fr_auto] sm:items-center">
        <div>
          <h2 className="font-sans text-lg font-semibold">Account</h2>
          <p className="text-sm text-muted">{user.email} · {p.sellerType === "business" ? "Business" : "Individual farmer"} · {[p.town, p.county].filter(Boolean).join(", ") || "No location set"}</p>
          <p className="mt-1 text-sm">
            {p.verified ? <span className="text-forest-700">Verified seller</span> : p.verificationRequested ? <span className="text-earth-600">Verification requested — Zarifa will contact you.</span> : <span className="text-muted">Not verified yet.</span>}
          </p>
        </div>
        <div className="flex gap-2">
          <Link href="/dashboard/profile" className="btn-light">Edit profile</Link>
          {!p.verified && !p.verificationRequested && (
            <form action={requestVerificationAction}><button className="btn-primary">Request verification</button></form>
          )}
        </div>
      </div>
    </div>
  );
}

function Stat({ label, value, icon: Icon, sub, href }: { label: string; value: number; icon: typeof Eye; sub?: string; href?: string }) {
  const body = (
    <>
      <Icon className="h-5 w-5 text-forest-700" />
      <p className="mt-3 font-display text-3xl">{value.toLocaleString()}</p>
      <p className="text-xs text-muted">{label} {sub && <span className="font-semibold text-earth-600">· {sub}</span>}</p>
    </>
  );
  return href ? <Link href={href} className="card p-4 hover:shadow-md">{body}</Link> : <div className="card p-4">{body}</div>;
}
