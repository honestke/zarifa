import type { Metadata } from "next";
import { FlaskConical, Lightbulb, FileText, ThermometerSun } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { CtaBand, FieldPostCard } from "@/components/eco";
import { FIELD_POSTS, RESEARCH_AREAS, RESEARCH_IMAGE } from "@/lib/ecosystem";

export const metadata: Metadata = {
  title: "Research & innovation",
  description: "Zarifa's applied research, technical knowledge, innovation hub and climate technology testing.",
};

const ICONS = [FlaskConical, FileText, Lightbulb, ThermometerSun];

export default function ResearchPage() {
  const insights = FIELD_POSTS.filter((p) => ["Insights", "Azolla", "Irrigation"].includes(p.topic)).slice(0, 4);
  return (
    <>
      <PageHeader
        eyebrow="Research & innovation"
        title={<>Where ideas become <em className="text-leaf-400">field-ready technology.</em></>}
        intro="Applied research, technical knowledge and a hands-on innovation hub, bridging science and the shamba."
        image={RESEARCH_IMAGE}
        crumbs={[["/research", "Research & innovation"]]}
      />
      <section className="section">
        <div className="container-z grid gap-6 sm:grid-cols-2">
          {RESEARCH_AREAS.map(([t, b], i) => {
            const Icon = ICONS[i];
            return (
              <div key={t} className="card p-7">
                <span className="grid h-11 w-11 place-items-center rounded-xl bg-leaf-100 text-forest-700"><Icon className="h-5 w-5" /></span>
                <h2 className="mt-4 text-2xl">{t}</h2>
                <p className="mt-2 leading-relaxed text-muted">{b}</p>
              </div>
            );
          })}
        </div>
      </section>
      <section className="section bg-white">
        <div className="container-z">
          <p className="eyebrow">Field insights</p>
          <h2 className="h-section mt-3">Numbers and notes from Zarifa farms.</h2>
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {insights.map((p) => <FieldPostCard key={p.id} p={p} />)}
          </div>
        </div>
      </section>
      <div className="pt-16 sm:pt-24" />
      <CtaBand
        title="Research with Zarifa."
        body="Universities, research institutions and technology providers: talk to us about trials, validation and joint research in Kenyan farming conditions."
        primary={["/contact?topic=partnership", "Get in touch"]}
        secondary={["/solutions", "Explore solutions"]}
      />
    </>
  );
}
