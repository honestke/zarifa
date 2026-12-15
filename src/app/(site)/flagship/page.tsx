import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { CtaBand } from "@/components/eco";
import { FLAGSHIP } from "@/lib/ecosystem";

export const metadata: Metadata = {
  title: "Flagship initiatives",
  description: `${FLAGSHIP.title}: implemented by Zarifa with ${FLAGSHIP.partner}.`,
};

export default function FlagshipPage() {
  return (
    <>
      <PageHeader
        eyebrow="Flagship initiatives"
        title={<>Programmes delivered with <em className="text-leaf-400">strategic partners.</em></>}
        intro="Zarifa is a private agricultural innovation and engineering company. Selected community-facing programmes are delivered as flagship initiatives together with partner organisations."
        image={FLAGSHIP.image}
        crumbs={[["/flagship", "Flagship initiatives"]]}
      />
      <section className="section">
        <div className="container-z grid gap-10 lg:grid-cols-[1.3fr_1fr]">
          <div>
            <p className="eyebrow">Featured initiative · {FLAGSHIP.county} County</p>
            <h2 className="h-section mt-3">{FLAGSHIP.title}</h2>
            <p className="mt-2 text-sm font-semibold uppercase tracking-wider text-earth-600">Implementation partner · {FLAGSHIP.partner}</p>
            <p className="mt-5 text-lg leading-relaxed text-charcoal/85">{FLAGSHIP.summary}</p>
            <h3 className="mt-10 text-xl">Project overview</h3>
            <p className="mt-3 leading-relaxed text-muted">{FLAGSHIP.overview}</p>
          </div>
          <div className="card self-start p-7">
            <h3 className="text-xl">Objectives</h3>
            <ul className="mt-4 space-y-3">
              {FLAGSHIP.objectives.map((o) => <li key={o} className="flex gap-3 text-sm leading-relaxed"><CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-forest-700" /> {o}</li>)}
            </ul>
          </div>
        </div>
      </section>
      <section className="section bg-white">
        <div className="container-z">
          <p className="eyebrow">Technologies demonstrated</p>
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {FLAGSHIP.technologies.map(([t, b], i) => (
              <div key={t} className="rounded-2xl border border-line p-6">
                <span className="font-display text-3xl text-leaf-500">{String(i + 1).padStart(2, "0")}</span>
                <h3 className="mt-2 text-lg">{t}</h3>
                <p className="mt-1 text-sm text-muted">{b}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
      <section className="section">
        <div className="container-z">
          <p className="eyebrow">From the field</p>
          <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
            {FLAGSHIP.gallery.map(([src, alt]) => (
              <figure key={src} className="relative aspect-square overflow-hidden rounded-2xl">
                <Image src={src} alt={alt} fill sizes="(min-width:1024px) 25vw, 50vw" className="object-cover" />
              </figure>
            ))}
          </div>
          <p className="mt-6 text-sm text-muted">
            Monitoring data, participant stories and scale-up plans for more counties will be published here as they are compiled. See also <Link href="/partners" className="font-semibold text-forest-700 underline">our partners</Link>.
          </p>
        </div>
      </section>
      <CtaBand
        title="Bring a climate-smart programme to your county."
        body="Zarifa works with implementation partners, development organisations and county governments to deliver practical, demonstrable farm technology."
        primary={["/contact?topic=partnership", "Partner with Zarifa"]}
        secondary={["/solutions", "Explore solutions"]}
      />
    </>
  );
}
