import Link from "next/link";
import { MessageCircle, Phone, Mail } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { getRepo } from "@/lib/db";
import { displayPhone, timeAgo, whatsappLink } from "@/lib/format";
import { setEnquiryStatusAction } from "@/app/actions/enquiries";

const STATUS_CLS: Record<string, string> = { new: "bg-earth-500 text-white", read: "bg-sand text-charcoal", replied: "bg-leaf-100 text-forest-700", closed: "bg-charcoal/10 text-muted" };

export default async function EnquiriesPage() {
  const user = await requireUser("/dashboard/enquiries");
  const repo = await getRepo();
  const seller = user.profile.role !== "buyer";
  const list = seller ? await repo.sellerEnquiries(user.id) : await repo.buyerEnquiries(user.id);
  return (
    <div>
      <h1 className="text-3xl">{seller ? "Buyer enquiries" : "My enquiries"}</h1>
      <p className="mt-1 text-sm text-muted">{seller ? "Reply by phone or WhatsApp, then update the status to keep track." : "Enquiries you've sent to sellers."}</p>
      {list.length === 0 ? (
        <div className="card mt-6 p-10 text-center text-sm text-muted">No enquiries yet.</div>
      ) : (
        <ul className="mt-6 grid gap-3">
          {list.map((e) => (
            <li key={e.id} className={`card p-5 ${e.status === "new" ? "!border-earth-500/50" : ""}`}>
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <p className="font-semibold">{seller ? e.name : e.listingTitle ?? "Enquiry"}</p>
                  <p className="text-xs text-muted">
                    {seller && e.listingTitle ? <>About <span className="font-medium text-charcoal">{e.listingTitle}</span> · </> : null}
                    {timeAgo(e.createdAt)}{e.quantity ? ` · wants ${e.quantity}` : ""}
                  </p>
                </div>
                <span className={`chip capitalize ${STATUS_CLS[e.status]}`}>{e.status}</span>
              </div>
              <p className="mt-3 whitespace-pre-line text-sm">{e.message}</p>
              {seller && (
                <div className="mt-4 flex flex-wrap items-center gap-2">
                  <a href={whatsappLink(e.phone, `Hello ${e.name}, thank you for your enquiry on Zarifa${e.listingTitle ? ` about ${e.listingTitle}` : ""}.`)} target="_blank" rel="noopener noreferrer" className="btn-whatsapp btn-sm"><MessageCircle className="h-3.5 w-3.5" /> WhatsApp</a>
                  <a href={`tel:+${e.phone}`} className="btn-light btn-sm"><Phone className="h-3.5 w-3.5" /> {displayPhone(e.phone)}</a>
                  {e.email && <a href={`mailto:${e.email}`} className="btn-light btn-sm"><Mail className="h-3.5 w-3.5" /> Email</a>}
                  <form action={setEnquiryStatusAction} className="ml-auto flex items-center gap-2">
                    <input type="hidden" name="id" value={e.id} />
                    <select name="status" defaultValue={e.status} className="field !w-auto !py-1.5 text-sm" aria-label="Status">
                      <option value="new">New</option><option value="read">Read</option><option value="replied">Replied</option><option value="closed">Closed</option>
                    </select>
                    <button className="btn-light btn-sm">Update</button>
                  </form>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
      {!seller && <Link href="/marketplace" className="btn-light mt-6">Browse more products</Link>}
    </div>
  );
}
