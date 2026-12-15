import type { Metadata } from "next";
import { Briefcase, GraduationCap, HeartHandshake, Sprout } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { CtaBand } from "@/components/eco";
import { CAREER_TRACKS } from "@/lib/ecosystem";
import { IMAGES } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "Careers",
  description: "Careers, internships, volunteering and graduate opportunities at Zarifa.",
};

const ICONS = [Briefcase, GraduationCap, HeartHandshake, Sprout];

export default function CareersPage() {
  return (
    <>
      <PageHeader
        eyebrow="Careers"
        title={<>Build a career that <em className="text-leaf-400">grows something.</em></>}
        intro="Zarifa is always keen to hear from engineers, agronomists, storytellers and community leaders who care about African agriculture."
        image={IMAGES.farmer}
        crumbs={[["/careers", "Careers"]]}
      />
      <section className="section">
        <div className="container-z">
          <div className="grid gap-6 sm:grid-cols-2">
            {CAREER_TRACKS.map(([t, b], i) => {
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
          <p className="mt-8 rounded-2xl bg-leaf-50 px-6 py-5 text-sm text-forest-800">
            There are no open positions listed right now. Send us your CV and the kind of role you&apos;re interested in, and we&apos;ll be in touch when something fits.
          </p>
        </div>
      </section>
      <CtaBand
        title="Introduce yourself."
        body="Tell us what you do, what you'd like to work on, and where you're based."
        primary={["/contact?topic=careers", "Get in touch"]}
        secondary={["/about", "About Zarifa"]}
      />
    </>
  );
}
