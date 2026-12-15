import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { after } from "next/server";
import { BadgeCheck, CalendarDays, Info, MapPin, MessageCircle, Package, Phone, Scale, ShieldAlert } from "lucide-react";
import { getRepo } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";
import { categoryName } from "@/lib/catalog";
import { displayPhone, enquiryText, fmtDate, ksh, qty, sellerName, timeAgo, whatsappLink } from "@/lib/format";
import { SITE_URL } from "@/lib/site";
import { PAYMENTS_ENABLED } from "@/lib/payments";
import { Gallery } from "@/components/product/gallery";
import { EnquiryForm } from "@/components/product/enquiry-form";
import { ReportListing } from "@/components/product/report-dialog";
import { ShareButton } from "@/components/product/share-button";
import { SaveButton } from "@/components/saved-store";
import { ListingGrid, SampleBadge, StateBadge } from "@/components/listing-card";
import { Avatar } from "@/components/avatar";
import { LazyListingsMapClient } from "@/components/marketplace/map-toggle";

async function load(slug: string) {
  const repo = await getRepo();
  const l = await repo.getListing(slug);
  return l ? { repo, l } : null;
}

export async function generateMetadata(props: PageProps<"/products/[slug]">): Promise<Metadata> {
  const r = await load((await props.params).slug);
  if (!r) return { title: "Product not found" };
  const { l } = r;
  const desc = `${ksh(l.price)} per ${l.unit} · ${l.town}, ${l.county}. ${l.description}`.slice(0, 160);
  return {
    title: `${l.title} in ${l.county}`,
    description: desc,
    alternates: { canonical: `/products/${l.slug}` },
    openGraph: { title: l.title, description: desc, images: l.images.slice(0, 1) },
    robots: l.isSample ? { index: false } : undefined,
  };
}

export default async function ProductPage(props: PageProps<"/products/[slug]">) {
  const { slug } = await props.params;
  const r = await load(slug);
  if (!r) notFound();
  const { repo, l } = r;
  const user = await getSessionUser();
  const isOwner = user?.id === l.sellerId;
  const isAdmin = user?.profile.role === "admin";
  const publicVisible = l.moderation === "approved" && l.state !== "paused" && !l.seller?.suspended;
  if (!publicVisible && !isOwner && !isAdmin) notFound();

  if (!isOwner) after(() => repo.incrementViews(l.id));

  const [related, categories] = await Promise.all([
    repo.searchListings({ category: l.categorySlug, pageSize: 5 }),
    repo.listCategories(),
  ]);
  const s = l.seller;
  const url = `${SITE_URL}/products/${l.slug}`;
  const wa = s?.whatsapp && !l.isSample ? whatsappLink(s.whatsapp, enquiryText(l.title, url)) : null;
  const catName = categoryName(l.categorySlug, categories);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: l.title,
    description: l.description,
    image: l.images,
    category: catName,
    offers: {
      "@type": "Offer",
      price: l.price,
      priceCurrency: "KES",
      availability: l.state === "available" ? "https://schema.org/InStock" : "https://schema.org/SoldOut",
      seller: { "@type": s?.sellerType === "business" ? "Organization" : "Person", name: sellerName(s) },
      areaServed: `${l.county}, Kenya`,
    },
  };

  return (
    <div className="container-z pt-6 pb-24 sm:pt-10 lg:pb-10">
      {!l.isSample && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />}
      <nav aria-label="Breadcrumb" className="mb-5 flex flex-wrap gap-1 text-xs text-muted">
        <Link href="/marketplace" className="hover:underline">Marketplace</Link> /
        <Link href={`/categories/${l.categorySlug}`} className="hover:underline">{catName}</Link> /
        <span className="text-charcoal">{l.title}</span>
      </nav>

      {(isOwner || isAdmin) && !publicVisible && (
        <p className="mb-5 flex items-center gap-2 rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-900 ring-1 ring-amber-200">
          <Info className="h-4 w-4 shrink-0" />
          Only you can see this listing right now ({l.state === "paused" ? "paused" : `moderation: ${l.moderation}`}).
          {l.moderationNote && <> Note from Zarifa: “{l.moderationNote}”</>}
        </p>
      )}
      {l.isSample && (
        <p className="mb-5 flex items-start gap-2 rounded-xl bg-earth-100 px-4 py-3 text-sm text-earth-600 ring-1 ring-earth-500/20">
          <Info className="mt-0.5 h-4 w-4 shrink-0" />
          This is a sample listing that demonstrates how the marketplace works. It is not real stock and the seller is not a real, verified business. Contact options are disabled.
        </p>
      )}

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1.25fr_1fr]">
        <div className="order-1 min-w-0 lg:col-start-1">
          <Gallery images={l.images} title={l.title} />
        </div>
        <div className="order-3 min-w-0 lg:order-none lg:col-start-1">
          <div>
            <h2 className="text-2xl">Product description</h2>
            <p className="mt-3 whitespace-pre-line leading-relaxed text-charcoal/90">{l.description}</p>
          </div>
          <div className="mt-8">
            <h2 className="text-2xl">Location</h2>
            <p className="mt-2 flex items-center gap-1.5 text-sm text-muted">
              <MapPin className="h-4 w-4 text-forest-700" />
              {[l.locationDetail, l.town, l.subCounty, `${l.county} County`].filter(Boolean).join(" · ")}
            </p>
            <div className="mt-4">
              <LazyListingsMapClient
                className="h-72"
                center={[l.lat, l.lng]}
                zoom={10}
                points={[{ id: l.id, lat: l.lat, lng: l.lng, title: l.title, subtitle: `${l.town}, ${l.county}`, href: `/products/${l.slug}`, price: `${ksh(l.price)} / ${l.unit}` }]}
              />
              <p className="mt-2 text-xs text-muted">Approximate trading area shown. Confirm the exact collection point with the seller.</p>
            </div>
          </div>
        </div>

        <div className="order-2 min-w-0 lg:order-none lg:sticky lg:top-24 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:self-start">
          <div className="card p-6">
            <div className="flex flex-wrap items-center gap-2">
              <StateBadge state={l.state} />
              <span className="chip bg-sand text-charcoal">{catName}</span>
              {l.isSample && <SampleBadge />}
            </div>
            <h1 className="mt-3 text-3xl leading-tight sm:text-4xl">{l.title}</h1>
            <p className="mt-4 text-3xl font-bold text-forest-800">
              {ksh(l.price)} <span className="text-base font-medium text-muted">per {l.unit}</span>
            </p>
            <dl className="mt-5 grid grid-cols-2 gap-3 text-sm">
              <Fact icon={Package} label="Available" value={`${qty(l.quantity)} ${l.unit}`} />
              <Fact icon={Scale} label="Minimum order" value={l.minOrder ? `${qty(l.minOrder)} ${l.unit}` : "No minimum"} />
              <Fact icon={MapPin} label="Location" value={`${l.town}, ${l.county}`} />
              <Fact icon={CalendarDays} label="Posted" value={fmtDate(l.createdAt)} />
            </dl>

            {isOwner ? (
              <div className="mt-6 grid gap-2">
                <Link href={`/dashboard/listings/${l.id}/edit`} className="btn-primary">Edit this listing</Link>
                <Link href="/dashboard/listings" className="btn-light">Manage my listings</Link>
              </div>
            ) : (
              <div className="mt-6 grid gap-2">
                {wa ? (
                  <a href={wa} target="_blank" rel="noopener noreferrer" className="btn-whatsapp !min-h-12">
                    <MessageCircle className="h-5 w-5" /> Enquire on WhatsApp
                  </a>
                ) : null}
                {s?.phone && !l.isSample && (
                  <a href={`tel:+${s.phone}`} className="btn-light !min-h-12">
                    <Phone className="h-4 w-4" /> Call {displayPhone(s.phone)}
                  </a>
                )}
                <a href="#enquire" className={wa ? "btn-light !min-h-12" : "btn-primary !min-h-12"}>Contact seller</a>
                <div className="grid grid-cols-2 gap-2">
                  <SaveButton id={l.id} variant="full" />
                  <ShareButton title={l.title} url={url} />
                </div>
              </div>
            )}
            <p className="mt-5 flex items-start gap-2 rounded-xl bg-sand px-3 py-2.5 text-xs leading-relaxed text-muted">
              <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-earth-600" />
              {PAYMENTS_ENABLED
                ? "Pay only through Zarifa's secure checkout."
                : "Zarifa connects buyers and sellers; payment and delivery are agreed directly. Inspect goods before paying and never send money to someone you haven't verified."}
            </p>
          </div>

          {s && (
            <Link href={`/sellers/${s.id}`} className="card mt-4 flex items-center gap-3 p-5 transition hover:shadow-lg">
              <Avatar name={sellerName(s)} url={s.avatarUrl} />
              <div className="min-w-0 flex-1">
                <p className="flex items-center gap-1 font-semibold">
                  <span className="truncate">{sellerName(s)}</span>
                  {s.verified && <BadgeCheck className="h-4 w-4 shrink-0 text-forest-700" aria-label="Verified seller" />}
                </p>
                <p className="text-xs text-muted">
                  {s.sellerType === "business" ? "Business" : "Individual farmer"} · {s.verified ? "Verified by Zarifa" : "Not yet verified"} · Joined {timeAgo(s.createdAt)}
                </p>
              </div>
              <span className="text-sm font-semibold text-forest-700">Profile →</span>
            </Link>
          )}
          <div className="mt-4 flex justify-between gap-4 px-1 text-xs text-muted">
            <span>{l.views} views</span>
            {!isOwner && <ReportListing listingId={l.id} />}
          </div>
        </div>
      </div>

      {!isOwner && (
        <section id="enquire" className="mt-12 scroll-mt-24">
          <div className="card grid gap-8 p-6 sm:p-8 lg:grid-cols-[1fr_1.4fr]">
            <div>
              <p className="eyebrow">Contact seller</p>
              <h2 className="mt-3 text-3xl">Send an enquiry</h2>
              <p className="mt-3 text-sm text-muted">
                Your message goes to {sellerName(s)}&apos;s enquiry inbox{s && !s.isSample ? " and email" : ""}. They will contact you on the phone number you provide.
              </p>
            </div>
            {l.isSample ? (
              <div className="rounded-xl bg-sand p-5 text-sm text-muted">
                Enquiries are disabled for sample listings. Browse real listings in the{" "}
                <Link href="/marketplace" className="font-semibold text-forest-700 underline">marketplace</Link>, or{" "}
                <Link href="/services?kind=bulk" className="font-semibold text-forest-700 underline">ask Zarifa to help you source {l.title.toLowerCase()}</Link>.
              </div>
            ) : (
              <EnquiryForm
                listingId={l.id}
                defaultMessage={enquiryText(l.title)}
                defaults={{ name: user ? user.profile.displayName : undefined, phone: user?.profile.phone ? `0${user.profile.phone.slice(3)}` : undefined, email: user?.email }}
              />
            )}
          </div>
        </section>
      )}

      {!isOwner && publicVisible && (
        <div className="fixed inset-x-0 bottom-0 z-40 flex items-center gap-2 border-t border-line bg-white/95 px-4 py-3 backdrop-blur lg:hidden">
          <p className="mr-auto min-w-0 truncate font-bold text-forest-800">{ksh(l.price)} <span className="text-xs font-medium text-muted">/ {l.unit}</span></p>
          {wa && <a href={wa} target="_blank" rel="noopener noreferrer" className="btn-whatsapp"><MessageCircle className="h-4 w-4" /> WhatsApp</a>}
          <a href="#enquire" className={wa ? "btn-light" : "btn-primary"}>Contact</a>
        </div>
      )}

      {related.items.filter((x) => x.id !== l.id).length > 0 && (
        <section className="mt-14">
          <h2 className="mb-6 text-3xl">More {catName.toLowerCase()}</h2>
          <ListingGrid items={related.items.filter((x) => x.id !== l.id).slice(0, 4)} />
        </section>
      )}
    </div>
  );
}

function Fact({ icon: Icon, label, value }: { icon: typeof MapPin; label: string; value: string }) {
  return (
    <div className="rounded-xl bg-cream p-3 ring-1 ring-line">
      <dt className="flex items-center gap-1.5 text-xs text-muted"><Icon className="h-3.5 w-3.5 text-forest-700" /> {label}</dt>
      <dd className="mt-1 font-semibold">{value}</dd>
    </div>
  );
}
