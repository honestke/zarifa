import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { CheckCircle2, Eye, Target } from "lucide-react";
import { IMAGES } from "@/lib/catalog";
import { COMPANY, ZARIFA_MODEL } from "@/lib/ecosystem";
import { PageHeader } from "@/components/page-header";
import { CtaBand } from "@/components/eco";

export const metadata: Metadata = {
  title: "About Zarifa",
  description: "Zarifa is a private Kenyan agricultural innovation and engineering company, and the team behind the Zarifa Agri Marketplace.",
};

export default function AboutPage() {
  return (
    <>
      <PageHeader
        eyebrow="About Zarifa"
        title={<>A private Kenyan agricultural <em className="text-leaf-400">innovation and engineering company.</em></>}
        intro={COMPANY.summary}
        image="/instagram/DcbwWuLEfUi.jpg"
        crumbs={[["/about", "About"]]}
      />

      <section className="section">
        <div className="container-z grid gap-6 md:grid-cols-2">
          <div className="card p-8">
            <span className="grid h-11 w-11 place-items-center rounded-xl bg-leaf-100 text-forest-700"><Eye className="h-5 w-5" /></span>
            <h2 className="mt-4 text-2xl">Our vision</h2>
            <p className="mt-3 text-lg leading-relaxed text-charcoal/85">{COMPANY.vision}</p>
          </div>
          <div className="card p-8">
            <span className="grid h-11 w-11 place-items-center rounded-xl bg-leaf-100 text-forest-700"><Target className="h-5 w-5" /></span>
            <h2 className="mt-4 text-2xl">Our mission</h2>
            <p className="mt-3 text-lg leading-relaxed text-charcoal/85">{COMPANY.mission}</p>
          </div>
        </div>
      </section>

      <section className="section bg-forest-900 text-white">
        <div className="container-z">
          <p className="eyebrow !text-leaf-400 before:!bg-leaf-400">The Zarifa model</p>
          <h2 className="h-section mt-3 !text-white">{ZARIFA_MODEL.tagline} <em className="text-leaf-400">{ZARIFA_MODEL.promise}</em></h2>
          <div className="mt-10 grid grid-cols-2 gap-4 lg:grid-cols-4">
            {ZARIFA_MODEL.pillars.map((p, i) => (
              <div key={p} className="rounded-2xl border border-white/15 p-6">
                <span className="font-display text-3xl text-leaf-400">{String(i + 1).padStart(2, "0")}</span>
                <p className="mt-2 text-xl font-semibold">{p}</p>
              </div>
            ))}
          </div>
          <ul className="mt-8 flex flex-wrap gap-2">
            {ZARIFA_MODEL.services.map((s) => <li key={s} className="rounded-full bg-white/10 px-4 py-1.5 text-sm">{s}</li>)}
          </ul>
        </div>
      </section>

      <section className="section">
        <div className="container-z">
          <p className="eyebrow">Core values</p>
          <h2 className="h-section mt-3">The principles we engineer by.</h2>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {COMPANY.values.map(([t, b]) => (
              <div key={t} className="rounded-2xl border border-line bg-white p-6">
                <h3 className="text-xl">{t}</h3>
                <p className="mt-2 text-sm text-muted">{b}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section bg-white">
        <div className="container-z grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {COMPANY.pillars.map(([t, b]) => (
            <div key={t} className="card p-7">
              <h2 className="text-xl">{t}</h2>
              <p className="mt-3 leading-relaxed text-muted">{b}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="section">
        <div className="container-z grid items-center gap-10 lg:grid-cols-2">
          <div className="relative aspect-[4/3] overflow-hidden rounded-[2rem]">
            <Image src={IMAGES.market} alt="Fresh produce at a Kenyan market" fill sizes="(min-width:1024px) 50vw, 100vw" className="object-cover" />
          </div>
          <div>
            <p className="eyebrow">What Zarifa is</p>
            <h2 className="h-section mt-3">A commercial technology company — and a marketplace.</h2>
            <ul className="mt-6 space-y-3">
              {COMPANY.identity.map((x) => <li key={x} className="flex gap-3"><CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-forest-700" /> {x}</li>)}
            </ul>
            <p className="mt-6 text-muted">
              The Zarifa Agri Marketplace connects farmers, suppliers and buyers across Kenya. Zarifa doesn&apos;t take ownership of marketplace products: sellers keep control of their goods and prices, and buyers deal with them directly.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/solutions" className="btn-primary">Our solutions</Link>
              <Link href="/marketplace" className="btn-light">Explore Marketplace</Link>
            </div>
          </div>
        </div>
      </section>

      <CtaBand
        title="Let's engineer your next agricultural system."
        body="Commercial farms, agribusinesses, institutions and investors: Zarifa's team can scope and deliver the solution."
        primary={["/contact?topic=consultation", "Request a consultation"]}
        secondary={["/projects", "See our projects"]}
      />
    </>
  );
}
