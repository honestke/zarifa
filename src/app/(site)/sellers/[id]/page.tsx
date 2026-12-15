import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BadgeCheck, MapPin, MessageCircle, Phone } from "lucide-react";
import { getRepo } from "@/lib/db";
import { displayPhone, sellerName, timeAgo, whatsappLink } from "@/lib/format";
import { ListingGrid } from "@/components/listing-card";
import { Avatar } from "@/components/avatar";

async function load(id: string) {
  const repo = await getRepo();
  const p = await repo.getProfile(id);
  if (!p || p.suspended || p.role === "buyer") return null;
  return { repo, p };
}

export async function generateMetadata(props: PageProps<"/sellers/[id]">): Promise<Metadata> {
  const r = await load((await props.params).id);
  return r ? { title: `${sellerName(r.p)} — seller on Zarifa`, description: r.p.bio ?? undefined, robots: r.p.isSample ? { index: false } : undefined } : {};
}

export default async function SellerPage(props: PageProps<"/sellers/[id]">) {
  const r = await load((await props.params).id);
  if (!r) notFound();
  const { repo, p } = r;
  const listings = await repo.searchListings({ sellerId: p.id, availability: "all", pageSize: 60 });
  const name = sellerName(p);
  return (
    <>
      <section className="border-b border-line bg-white">
        <div className="container-z flex flex-col gap-6 py-10 sm:flex-row sm:items-center">
          <Avatar name={name} url={p.avatarUrl} size="h-24 w-24" />
          <div className="flex-1">
            <p className="eyebrow">{p.sellerType === "business" ? "Business" : "Farmer"}</p>
            <h1 className="mt-2 flex flex-wrap items-center gap-2 text-4xl">
              {name}
              {p.verified && <span className="chip bg-leaf-100 font-sans text-forest-700"><BadgeCheck className="h-4 w-4" /> Verified by Zarifa</span>}
            </h1>
            <p className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted">
              {p.county && <span className="flex items-center gap-1"><MapPin className="h-4 w-4 text-forest-700" />{[p.town, p.subCounty, p.county].filter(Boolean).join(", ")}</span>}
              <span>Member since {timeAgo(p.createdAt).replace(" ago", "")} ago</span>
              {p.isSample && <span className="chip bg-earth-100 text-earth-600">Sample profile</span>}
            </p>
            {p.bio && <p className="mt-4 max-w-2xl text-charcoal/85">{p.bio}</p>}
          </div>
          {!p.isSample && (
            <div className="flex flex-col gap-2">
              {p.whatsapp && (
                <a className="btn-whatsapp" target="_blank" rel="noopener noreferrer" href={whatsappLink(p.whatsapp, `Hello ${name}, I found your products on Zarifa.`)}>
                  <MessageCircle className="h-4 w-4" /> WhatsApp
                </a>
              )}
              {p.phone && <a className="btn-light" href={`tel:+${p.phone}`}><Phone className="h-4 w-4" /> {displayPhone(p.phone)}</a>}
            </div>
          )}
        </div>
      </section>
      <div className="container-z py-10">
        <h2 className="mb-6 text-2xl">Products from {name} <span className="text-muted">({listings.total})</span></h2>
        {listings.items.length ? <ListingGrid items={listings.items} /> : <p className="text-muted">No active listings right now.</p>}
      </div>
    </>
  );
}
