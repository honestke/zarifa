import type { Metadata } from "next";
import { PageHeader } from "@/components/page-header";
import { CtaBand, SolutionCard } from "@/components/eco";
import { COMPANY, ENGINEERING_IMAGE, SOLUTIONS } from "@/lib/ecosystem";

export const metadata: Metadata = {
  title: "Solutions",
  description: "Zarifa's agricultural engineering solutions: climate-smart agriculture, smart farm systems, hydroponics, greenhouses, Azolla, livestock, renewable energy, irrigation, agribusiness and contract farming.",
};

export default function SolutionsPage() {
  return (
    <>
      <PageHeader
        eyebrow="Solutions"
        title={<>A complete agritech system, <em className="text-leaf-400">engineered for Africa.</em></>}
        intro={`${SOLUTIONS.length} integrated solution areas, one mission: productive, profitable and resilient farms.`}
        image={ENGINEERING_IMAGE}
        crumbs={[["/solutions", "Solutions"]]}
      />
      <section className="section">
        <div className="container-z grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {SOLUTIONS.map((s, i) => <SolutionCard key={s.slug} s={s} index={i} />)}
        </div>
      </section>
      <section className="section bg-white">
        <div className="container-z grid gap-10 lg:grid-cols-[1fr_1.4fr]">
          <div>
            <p className="eyebrow">Our standard</p>
            <h2 className="h-section mt-3">Engineered to perform.</h2>
          </div>
          <div>
            <p className="text-lg leading-relaxed text-charcoal/85">{COMPANY.standard.body}</p>
            <ul className="mt-8 grid gap-4 sm:grid-cols-2">
              {COMPANY.standard.points.map(([t, b]) => (
                <li key={t} className="rounded-2xl border border-line p-5">
                  <p className="font-semibold">{t}</p>
                  <p className="mt-1 text-sm text-muted">{b}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
      <div className="pt-16 sm:pt-24" />
      <CtaBand
        title="Let's engineer your next agricultural system."
        body="Whether you run a commercial farm, an agribusiness, an institution or an investment portfolio, Zarifa's engineering team can scope and deliver the solution."
        primary={["/contact?topic=consultation", "Request a consultation"]}
        secondary={["/catalogue", "Product catalogue"]}
      />
    </>
  );
}
