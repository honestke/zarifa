import type { Metadata } from "next";
import Link from "next/link";
import { Handshake } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { CtaBand } from "@/components/eco";
import { FLAGSHIP, PARTNER_GROUPS } from "@/lib/ecosystem";
import { IMAGES } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "Partners",
  description: "Zarifa works with partners across government, academia, industry, technology and finance to design, validate and deploy agricultural systems.",
};

export default function PartnersPage() {
  return (
    <>
      <PageHeader
        eyebrow="Partners"
        title={<>Building capability <em className="text-leaf-400">through collaboration.</em></>}
        intro="Zarifa works with partners across government, academia, industry, technology and finance to design, validate and deploy agricultural systems."
        image={IMAGES.hills}
        crumbs={[["/partners", "Partners"]]}
      />
      <section className="section">
        <div className="container-z">
          <div className="card grid gap-8 p-7 sm:p-10 lg:grid-cols-[auto_1fr]">
            <span className="grid h-16 w-16 place-items-center rounded-2xl bg-leaf-100 text-forest-700"><Handshake className="h-8 w-8" /></span>
            <div>
              <p className="eyebrow">Implementation partner</p>
              <h2 className="h-section mt-3">{FLAGSHIP.partner}</h2>
              <p className="mt-4 max-w-3xl leading-relaxed text-muted">
                {FLAGSHIP.partner} works with Zarifa to implement selected community-based climate-smart agriculture initiatives, including the{" "}
                <Link href="/flagship" className="font-semibold text-forest-700 underline">{FLAGSHIP.title}</Link>. Zarifa provides the engineering design, technology and technical training, while {FLAGSHIP.partner} leads community mobilisation and on-the-ground implementation.
              </p>
            </div>
          </div>
        </div>
      </section>
      <section className="section bg-white">
        <div className="container-z">
          <p className="eyebrow">Who we work with</p>
          <h2 className="h-section mt-3">Partnership areas</h2>
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {PARTNER_GROUPS.map(([t, b]) => (
              <div key={t} className="rounded-2xl border border-line p-6">
                <h3 className="text-lg">{t}</h3>
                <p className="mt-1 text-sm text-muted">{b}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
      <div className="pt-16 sm:pt-24" />
      <CtaBand
        title="Partner with Zarifa."
        body="Government, universities, research institutions, technology providers, financiers and development partners: let's design and deploy agricultural systems together."
        primary={["/contact?topic=partnership", "Start a conversation"]}
        secondary={["/flagship", "See our flagship initiative"]}
      />
    </>
  );
}
