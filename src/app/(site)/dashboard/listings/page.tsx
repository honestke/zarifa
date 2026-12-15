import Image from "next/image";
import Link from "next/link";
import { Eye, Pencil, PlusCircle } from "lucide-react";
import { requireSeller } from "@/lib/auth";
import { getRepo } from "@/lib/db";
import { timeAgo } from "@/lib/format";
import { deleteListingAction, setListingStateAction, updateQuickAction } from "@/app/actions/listings";
import { ModerationBadge } from "@/components/moderation-badge";
import { ConfirmButton } from "@/components/confirm-button";

const NOTICES: Record<string, string> = {
  pending: "Product submitted. It will go live once Zarifa has reviewed it (usually within a day).",
  published: "Product published and live in the marketplace.",
  updated: "Changes saved.",
  deleted: "Listing deleted.",
};

export default async function MyListingsPage(props: PageProps<"/dashboard/listings">) {
  const user = await requireSeller("/dashboard/listings");
  const listings = await (await getRepo()).sellerListings(user.id);
  const saved = (await props.searchParams).saved;
  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl">My listings <span className="text-muted">({listings.length})</span></h1>
        <Link href="/dashboard/listings/new" className="btn-primary"><PlusCircle className="h-4 w-4" /> Publish product</Link>
      </div>
      {typeof saved === "string" && NOTICES[saved] && <p role="status" className="mt-4 rounded-xl bg-leaf-100 px-4 py-3 text-sm text-forest-800">{NOTICES[saved]}</p>}
      {listings.length === 0 ? (
        <div className="card mt-6 p-10 text-center">
          <p className="font-display text-2xl">No products yet</p>
          <p className="mt-2 text-sm text-muted">Publishing takes a few minutes.</p>
          <Link href="/dashboard/listings/new" className="btn-primary mt-5">Publish your first product</Link>
        </div>
      ) : (
        <ul className="mt-6 grid gap-4">
          {listings.map((l) => (
            <li key={l.id} className="card overflow-hidden">
              <div className="flex flex-col gap-4 p-4 sm:flex-row">
                <div className="relative aspect-[4/3] w-full shrink-0 overflow-hidden rounded-xl bg-sand sm:w-40">
                  {l.images[0] && <Image src={l.images[0]} alt="" fill sizes="160px" className="object-cover" />}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-3">
                    <Link href={`/products/${l.slug}`} className="font-semibold hover:text-forest-700">{l.title}</Link>
                    <ModerationBadge l={l} />
                  </div>
                  <p className="mt-1 text-xs text-muted">{l.town}, {l.county} · posted {timeAgo(l.createdAt)} · <Eye className="inline h-3 w-3" /> {l.views}</p>
                  {l.moderationNote && <p className="mt-2 rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-900">Zarifa: {l.moderationNote}</p>}
                  <form action={updateQuickAction} className="mt-3 flex flex-wrap items-end gap-2">
                    <input type="hidden" name="id" value={l.id} />
                    <label className="text-xs text-muted">Price (KSh / {l.unit})
                      <input name="price" type="number" min={0} step="any" defaultValue={l.price} className="field mt-1 !w-36 !py-2" />
                    </label>
                    <label className="text-xs text-muted">Quantity
                      <input name="quantity" type="number" min={0} step="any" defaultValue={l.quantity} className="field mt-1 !w-28 !py-2" />
                    </label>
                    <button className="btn-light btn-sm">Update</button>
                  </form>
                </div>
              </div>
              <div className="flex flex-wrap gap-2 border-t border-line bg-cream/60 px-4 py-3">
                <Link href={`/dashboard/listings/${l.id}/edit`} className="btn-light btn-sm"><Pencil className="h-3.5 w-3.5" /> Edit</Link>
                {l.state !== "available" && <StateBtn id={l.id} state="available" label={l.state === "sold" ? "Mark available" : "Resume"} />}
                {l.state === "available" && <StateBtn id={l.id} state="paused" label="Pause" />}
                {l.state !== "sold" && <StateBtn id={l.id} state="sold" label="Mark as sold" />}
                <form action={deleteListingAction} className="ml-auto">
                  <input type="hidden" name="id" value={l.id} />
                  <ConfirmButton message={`Delete "${l.title}"? This cannot be undone.`} className="btn-danger btn-sm">Delete</ConfirmButton>
                </form>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function StateBtn({ id, state, label }: { id: string; state: string; label: string }) {
  return (
    <form action={setListingStateAction}>
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="state" value={state} />
      <button className="btn-light btn-sm">{label}</button>
    </form>
  );
}
