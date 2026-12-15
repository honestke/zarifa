import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { CtaBand, FieldPostCard } from "@/components/eco";
import { ENGINEERING_IMAGE, FIELD_POSTS, PROJECT_AREAS } from "@/lib/ecosystem";

export const metadata: Metadata = {
  title: "Projects",
  description: "Zarifa's project delivery: hydroponics, greenhouses, Azolla, livestock, water, solar, engineering, innovation and research.",
};

export default function ProjectsPage() {
  const farm = FIELD_POSTS.filter((p) => ["Zarifa farm", "Contract farming", "Smart farm systems", "Precision agriculture"].includes(p.topic)).slice(0, 4);
  return (
    <>
      <PageHeader
        eyebrow="Projects"
        title={<>A portfolio built on <em className="text-leaf-400">engineering, not slogans.</em></>}
        intro="The areas Zarifa designs, builds and commissions. Detailed project profiles and results are added as projects are documented."
        image={ENGINEERING_IMAGE}
        crumbs={[["/projects", "Projects"]]}
      />
      <section className="section">
        <div className="container-z grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {PROJECT_AREAS.map(([t, b, slug]) => {
            const inner = (
              <>
                <h2 className="text-xl">{t}</h2>
                <p className="mt-2 text-sm leading-relaxed text-muted">{b}</p>
                {slug && <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-forest-700">Related solution <ArrowRight className="h-4 w-4" /></span>}
              </>
            );
            return slug ? (
              <Link key={t} href={`/solutions/${slug}`} className="card p-6 transition hover:shadow-md">{inner}</Link>
            ) : (
              <Link key={t} href="/research" className="card p-6 transition hover:shadow-md">{inner}</Link>
            );
          })}
        </div>
      </section>
      <section className="section bg-white">
        <div className="container-z">
          <p className="eyebrow">On Zarifa farms</p>
          <h2 className="h-section mt-3">Work in progress, built to last.</h2>
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {farm.map((p) => <FieldPostCard key={p.id} p={p} compact />)}
          </div>
        </div>
      </section>
      <div className="pt-16 sm:pt-24" />
      <CtaBand
        title="Planning a commercial farm project?"
        body="Share your site, crop or livestock plans and budget. Zarifa's engineers will scope the system and the numbers."
        primary={["/contact?topic=consultation", "Request a consultation"]}
        secondary={["/catalogue", "Product catalogue"]}
      />
    </>
  );
}
