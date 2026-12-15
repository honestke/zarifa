import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  Handshake,
  MapPinned,
  MessageCircle,
  PackagePlus,
  Search,
  ShieldCheck,
  Smartphone,
  Sprout,
  Store,
  Truck,
} from "lucide-react";
import { getRepo } from "@/lib/db";
import { IMAGES } from "@/lib/catalog";
import { ksh, sellerName } from "@/lib/format";
import { COUNTIES } from "@/lib/kenya";
import { ListingGrid } from "@/components/listing-card";
import { SearchBar } from "@/components/search-bar";
import { NewsletterForm } from "@/components/forms/newsletter-form";
import { HomeMap } from "@/components/map/home-map";
import { DivisionCards } from "@/components/division-cards";
import { Avatar } from "@/components/avatar";
import { FieldPostCard, SolutionCard } from "@/components/eco";
import { COMPANY, DISCIPLINES, FIELD_POSTS, FLAGSHIP, SOLUTIONS } from "@/lib/ecosystem";

export default async function HomePage() {
  const repo = await getRepo();
  const [settings, categories, featured, latest, sellers, counts, all] = await Promise.all([
    repo.getSettings(),
    repo.listCategories(),
    repo.searchListings({ featured: true, pageSize: 8 }),
    repo.searchListings({ sort: "newest", pageSize: 8 }),
    repo.featuredSellers(4),
    repo.listingCounts(),
    repo.searchListings({ pageSize: 200 }),
  ]);
  const h = settings.home;
  const activeCounties = Object.entries(counts.byCounty).sort((a, b) => b[1] - a[1]);
  const featuredItems = featured.items.length ? featured.items : latest.items;

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="container-z grid items-center gap-10 pt-10 pb-16 lg:grid-cols-[1.05fr_1fr] lg:pt-16 lg:pb-24">
          <div className="animate-fade-up">
            <p className="eyebrow">Agricultural marketplace · Kenya</p>
            <h1 className="mt-5 text-[2.6rem] leading-[1.02] font-medium text-charcoal sm:text-6xl lg:text-[4.4rem]">
              {h.heroTitle}{" "}
              <em className="block font-normal text-forest-700 italic">{h.heroAccent}</em>
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted">{h.heroSubtitle}</p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link href="/marketplace" className="btn-primary !min-h-12 !px-7 text-[15px]">
                Explore Marketplace <ArrowRight className="h-4 w-4" />
              </Link>
              <Link href="/sell" className="btn-light !min-h-12 !px-7 text-[15px]">
                Sell Your Products
              </Link>
            </div>
            <div className="mt-10 max-w-2xl">
              <SearchBar compact />
            </div>
          </div>
          <div className="relative animate-fade-up [animation-delay:120ms]">
            <div className="relative aspect-[4/5] overflow-hidden rounded-[2rem] sm:aspect-[5/5] lg:aspect-[4/5]">
              <Image src={h.heroImage} alt="Farmer planting seedlings in a field" fill priority sizes="(min-width:1024px) 45vw, 100vw" className="object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-forest-950/70 via-transparent to-transparent" />
              <div className="absolute right-5 bottom-5 left-5 text-white">
                <p className="text-xs font-semibold tracking-[0.2em] text-leaf-400 uppercase">Farm to buyer</p>
                <p className="mt-1 font-display text-2xl leading-tight">From the farm gate in Kitale to a buyer in Nairobi.</p>
              </div>
            </div>
            <div className="absolute top-6 -left-3 hidden rounded-2xl bg-white p-3 pr-5 shadow-xl ring-1 ring-line sm:flex sm:items-center sm:gap-3 lg:-left-8">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-leaf-100 text-forest-700"><Store className="h-5 w-5" /></span>
              <span>
                <span className="block text-[11px] text-muted">Listings live now</span>
                <span className="block font-display text-lg font-semibold">{all.total} products</span>
              </span>
            </div>
            <div className="absolute -right-3 bottom-28 hidden rounded-2xl bg-white p-3 pr-5 shadow-xl ring-1 ring-line sm:flex sm:items-center sm:gap-3 lg:-right-6">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-earth-100 text-earth-600"><MapPinned className="h-5 w-5" /></span>
              <span>
                <span className="block text-[11px] text-muted">Search across</span>
                <span className="block font-display text-lg font-semibold">All 47 counties</span>
              </span>
            </div>
          </div>
        </div>
        {/* Discipline ticker */}
        <div className="overflow-hidden border-y border-line bg-white py-4" aria-hidden="true">
          <div className="flex w-max animate-marquee gap-10 whitespace-nowrap">
            {[...DISCIPLINES, ...DISCIPLINES].map((d, i) => (
              <span key={i} className="flex items-center gap-10 text-xs font-semibold tracking-[0.22em] text-forest-800 uppercase">
                {d}
                <Sprout className="h-3.5 w-3.5 text-leaf-500" />
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* Divisions */}
      <section className="section">
        <div className="container-z">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="eyebrow">The Zarifa group</p>
              <h2 className="h-section mt-3 max-w-2xl">One platform, growing divisions — with agriculture at its heart.</h2>
            </div>
            <Link href="/divisions" className="btn-ghost">All divisions <ArrowRight className="h-4 w-4" /></Link>
          </div>
          <DivisionCards divisions={settings.divisions} />
        </div>
      </section>

      {/* Engineering & solutions */}
      <section className="section bg-white">
        <div className="container-z grid gap-10 lg:grid-cols-[1fr_1.3fr]">
          <div>
            <p className="eyebrow">Our standard</p>
            <h2 className="h-section mt-3">Engineered to perform.</h2>
            <p className="mt-4 text-muted">{COMPANY.standard.body}</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/solutions" className="btn-primary">Explore solutions</Link>
              <Link href="/contact?topic=consultation" className="btn-light">Request consultation</Link>
            </div>
          </div>
          <ul className="grid gap-4 sm:grid-cols-2">
            {COMPANY.standard.points.map(([t, b]) => (
              <li key={t} className="rounded-2xl border border-line p-6">
                <p className="font-display text-xl">{t}</p>
                <p className="mt-2 text-sm text-muted">{b}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section">
        <div className="container-z">
          <SectionHead eyebrow="Our solutions" title="A full-stack agritech ecosystem, engineered for Africa" href="/solutions" cta={`All ${SOLUTIONS.length} solution areas`} />
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {SOLUTIONS.slice(0, 6).map((sol) => <SolutionCard key={sol.slug} s={sol} />)}
          </div>
        </div>
      </section>

      {/* Flagship initiative */}
      <section className="container-z">
        <div className="grid overflow-hidden rounded-[2rem] bg-forest-900 text-white lg:grid-cols-2">
          <div className="relative min-h-64">
            <Image src={FLAGSHIP.image} alt="Conserved fodder bales" fill sizes="(min-width:1024px) 50vw, 100vw" className="object-cover" />
          </div>
          <div className="p-8 sm:p-12">
            <p className="eyebrow !text-leaf-400 before:!bg-leaf-400">Flagship initiative</p>
            <h2 className="h-section mt-3 !text-white">{FLAGSHIP.title}</h2>
            <p className="mt-4 text-white/75">{FLAGSHIP.summary}</p>
            <Link href="/flagship" className="btn-primary mt-8 !bg-leaf-400 !text-forest-950">View the initiative <ArrowRight className="h-4 w-4" /></Link>
          </div>
        </div>
      </section>

      {/* Featured */}
      <section className="section bg-white">
        <div className="container-z">
          <SectionHead eyebrow="Featured" title="Featured agricultural products" href="/marketplace" cta="View marketplace" />
          <ListingGrid items={featuredItems.slice(0, 8)} />
        </div>
      </section>

      {/* Categories */}
      <section className="section">
        <div className="container-z">
          <SectionHead eyebrow="Browse" title="Browse products by category" href="/categories" cta="All categories" />
          <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-4 lg:grid-cols-7">
            {categories.map((c) => (
              <Link key={c.slug} href={`/categories/${c.slug}`} className="group relative aspect-[4/5] overflow-hidden rounded-2xl bg-sand lg:aspect-[3/4]">
                <Image src={c.image} alt="" fill sizes="(min-width:1024px) 14vw, (min-width:768px) 25vw, 50vw" className="object-cover transition duration-500 group-hover:scale-105" />
                <div className="absolute inset-0 bg-gradient-to-t from-forest-950/85 via-forest-950/10 to-transparent" />
                <div className="absolute right-3 bottom-3 left-3 text-white">
                  <p className="text-sm leading-tight font-semibold">{c.name}</p>
                  <p className="mt-0.5 text-xs text-white/70">{counts.byCategory[c.slug] ?? 0} listings</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Near you */}
      <section className="section bg-forest-900 text-white">
        <div className="container-z grid grid-cols-1 gap-10 lg:grid-cols-[1fr_1.3fr] lg:items-center">
          <div>
            <p className="eyebrow !text-leaf-400 before:!bg-leaf-400">Location-based discovery</p>
            <h2 className="mt-3 font-display text-3xl leading-tight sm:text-4xl">Discover products near your location.</h2>
            <p className="mt-4 max-w-md text-white/70">
              Filter by county, sub-county and town, or share your location to see the nearest sellers first. Sellers show their trading area — never a home address.
            </p>
            <Link href="/near-me" className="btn mt-6 bg-leaf-500 text-forest-950 hover:bg-leaf-400">
              <MapPinned className="h-4 w-4" /> Find products near me
            </Link>
            <div className="mt-8 flex flex-wrap gap-2">
              {activeCounties.slice(0, 10).map(([county, n]) => (
                <Link key={county} href={`/marketplace?county=${encodeURIComponent(county)}`} className="chip bg-white/10 px-3 py-1.5 text-white/90 ring-1 ring-white/15 hover:bg-white/20">
                  {county} <span className="text-leaf-400">{n}</span>
                </Link>
              ))}
            </div>
          </div>
          <HomeMap
            points={all.items.map((l) => ({
              id: l.id,
              lat: l.lat,
              lng: l.lng,
              title: l.title,
              subtitle: `${l.town}, ${l.county}`,
              href: `/products/${l.slug}`,
              price: `${ksh(l.price)} / ${l.unit}`,
            }))}
          />
        </div>
      </section>

      {/* Sellers */}
      {sellers.length > 0 && (
        <section className="section">
          <div className="container-z">
            <SectionHead eyebrow="Sellers" title="Featured farmers and suppliers" href="/marketplace" cta="Browse all sellers' products" />
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {sellers.map((s) => (
                <Link key={s.id} href={`/sellers/${s.id}`} className="card group p-5 transition hover:shadow-lg">
                  <div className="flex items-center gap-3">
                    <Avatar name={sellerName(s)} url={s.avatarUrl} />
                    <div className="min-w-0">
                      <p className="flex items-center gap-1 truncate font-semibold group-hover:text-forest-700">
                        <span className="truncate">{sellerName(s)}</span>
                        {s.verified && <BadgeCheck className="h-4 w-4 shrink-0 text-forest-700" />}
                      </p>
                      <p className="text-xs text-muted">{[s.town, s.county].filter(Boolean).join(", ")}</p>
                    </div>
                  </div>
                  <p className="mt-4 line-clamp-2 text-sm text-muted">{s.bio}</p>
                  <p className="mt-4 text-xs font-semibold text-forest-700">{s.listingCount} active listing{s.listingCount === 1 ? "" : "s"} →</p>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* How it works */}
      <section className="section bg-white">
        <div className="container-z">
          <div className="max-w-2xl">
            <p className="eyebrow">How Zarifa works</p>
            <h2 className="h-section mt-3">Zarifa connects — it doesn&apos;t take ownership of your produce.</h2>
            <p className="mt-4 text-muted">
              A farmer with 100 bags of maize in Kitale meets a buyer looking for 100 bags in Nairobi. Zarifa makes the introduction; buyer and seller agree price, payment and delivery directly.
            </p>
          </div>
          <div className="mt-12 grid gap-6 lg:grid-cols-2">
            <Steps
              title="For buyers"
              steps={[
                [Search, "Search or browse", "Find products by name, category, price or county — no account needed."],
                [MapPinned, "Compare nearby offers", "See trading locations on the map and pick the closest seller."],
                [MessageCircle, "Contact the seller", "Send an enquiry or open WhatsApp with a ready-made message."],
              ]}
            />
            <Steps
              title="For sellers"
              steps={[
                [Smartphone, "Create a free account", "Register as an individual farmer or a business in a minute."],
                [PackagePlus, "Publish your product", "Add photos, price, quantity and your trading location."],
                [Handshake, "Receive enquiries", "Buyers reach you by phone, WhatsApp or the enquiry inbox."],
              ]}
            />
          </div>
        </div>
      </section>

      {/* Why */}
      <section className="section">
        <div className="container-z grid grid-cols-1 gap-10 lg:grid-cols-[1fr_1.2fr] lg:items-center">
          <div className="relative aspect-[4/3] overflow-hidden rounded-[2rem]">
            <Image src={IMAGES.market} alt="Fresh produce at a market" fill sizes="(min-width:1024px) 45vw, 100vw" className="object-cover" />
          </div>
          <div>
            <p className="eyebrow">Why choose Zarifa</p>
            <h2 className="h-section mt-3">Built for how agricultural trade actually happens in Kenya.</h2>
            <div className="mt-8 grid gap-6 sm:grid-cols-2">
              {[
                [MapPinned, "Location first", "Every listing shows county, sub-county and town, so you know where produce is before you call."],
                [ShieldCheck, "Moderated listings", "New listings are reviewed, and anyone can report a misleading advert."],
                [Smartphone, "Made for phones", "Fast pages that work on slower mobile data, with WhatsApp built in."],
                [Truck, "Room to grow", "Bulk purchasing, logistics and partnership enquiries in one place."],
              ].map(([Icon, t, d]) => {
                const I = Icon as typeof MapPinned;
                return (
                  <div key={t as string}>
                    <span className="grid h-11 w-11 place-items-center rounded-xl bg-leaf-100 text-forest-700"><I className="h-5 w-5" /></span>
                    <p className="mt-3 font-semibold">{t as string}</p>
                    <p className="mt-1 text-sm leading-relaxed text-muted">{d as string}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Become a seller */}
      <section className="container-z">
        <div className="relative overflow-hidden rounded-[2rem] bg-forest-800 px-6 py-14 text-white sm:px-12">
          <Image src={IMAGES.hills} alt="" fill sizes="100vw" className="object-cover opacity-25" />
          <div className="relative max-w-2xl">
            <p className="eyebrow !text-leaf-400 before:!bg-leaf-400">Become a seller</p>
            <h2 className="mt-3 font-display text-3xl leading-tight sm:text-5xl">Have produce, inputs or equipment to sell?</h2>
            <p className="mt-4 text-white/75">List it on Zarifa for free and let buyers across Kenya find you. Publishing takes a few minutes from your phone.</p>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <Link href="/register?role=seller" className="btn bg-white text-forest-800 hover:bg-leaf-50">Start selling</Link>
              <Link href="/sell" className="btn text-white ring-1 ring-white/30 hover:bg-white/10">How selling works</Link>
            </div>
          </div>
        </div>
      </section>

      {/* Latest */}
      <section className="section">
        <div className="container-z">
          <SectionHead eyebrow="Just in" title="Latest agricultural listings" href="/marketplace?sort=newest" cta="See all new listings" />
          <ListingGrid items={latest.items} />
        </div>
      </section>

      {/* Field journal (Instagram) */}
      <section className="section bg-white">
        <div className="container-z">
          <SectionHead eyebrow="Field journal" title="Moments from Zarifa farms" href="/news" cta="All stories" />
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {FIELD_POSTS.slice(0, 4).map((p) => <FieldPostCard key={p.id} p={p} compact />)}
          </div>
        </div>
      </section>

      {/* Testimonials (only real ones, added by admin) */}
      {settings.testimonials.length > 0 && (
        <section className="section bg-white">
          <div className="container-z">
            <p className="eyebrow">Voices from the marketplace</p>
            <div className="mt-8 grid gap-5 md:grid-cols-3">
              {settings.testimonials.map((t, i) => (
                <figure key={i} className="card p-6">
                  <blockquote className="font-display text-lg leading-snug">&ldquo;{t.quote}&rdquo;</blockquote>
                  <figcaption className="mt-4 text-sm"><span className="font-semibold">{t.name}</span> <span className="text-muted">{t.role}</span></figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Newsletter */}
      <section className="section">
        <div className="container-z">
          <div className="card grid gap-6 p-8 sm:p-10 lg:grid-cols-2 lg:items-center">
            <div>
              <p className="eyebrow">Newsletter</p>
              <h2 className="h-section mt-3 !text-3xl">Market updates in your inbox.</h2>
              <p className="mt-2 text-muted">New listings, market information and opportunities from Zarifa. Unsubscribe anytime.</p>
            </div>
            <NewsletterForm />
          </div>
        </div>
      </section>
      <p className="sr-only">Covering {COUNTIES.length} counties.</p>
    </>
  );
}

function SectionHead({ eyebrow, title, href, cta }: { eyebrow: string; title: string; href: string; cta: string }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div>
        <p className="eyebrow">{eyebrow}</p>
        <h2 className="h-section mt-3">{title}</h2>
      </div>
      <Link href={href} className="btn-ghost">
        {cta} <ArrowRight className="h-4 w-4" />
      </Link>
    </div>
  );
}

function Steps({ title, steps }: { title: string; steps: [typeof Search, string, string][] }) {
  return (
    <div className="rounded-[var(--radius-card)] bg-cream p-6 ring-1 ring-line sm:p-8">
      <p className="font-display text-2xl">{title}</p>
      <ol className="mt-6 space-y-6">
        {steps.map(([Icon, t, d], i) => (
          <li key={t} className="flex gap-4">
            <span className="relative grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-white text-forest-700 ring-1 ring-line">
              <Icon className="h-5 w-5" />
              <span className="absolute -top-2 -right-2 grid h-5 w-5 place-items-center rounded-full bg-forest-700 text-[10px] font-bold text-white">{i + 1}</span>
            </span>
            <span>
              <span className="block font-semibold">{t}</span>
              <span className="block text-sm text-muted">{d}</span>
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}
