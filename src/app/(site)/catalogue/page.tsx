import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { ConsultCard } from "@/components/eco";
import { CATALOGUE, catalogueBySlug, ENGINEERING_IMAGE } from "@/lib/ecosystem";

export const metadata: Metadata = {
  title: "Product catalogue",
  description: "Zarifa's engineered products and services: Azolla starter culture, hydroponic systems, greenhouse kits, livestock systems, irrigation, organic fertilizers, training, engineering and consultancy.",
};

export default async function CataloguePage(props: PageProps<"/catalogue">) {
  const item = (await props.searchParams).item;
  const chosen = typeof item === "string" ? catalogueBySlug(item) : undefined;
  const message = `I'd like a quotation for ${chosen ? chosen.title : "(product or system)"}.
Farm location: 
Size or quantity: `;
  return (
    <>
      <PageHeader
        eyebrow="Product catalogue"
        title={<>Engineered products for <em className="text-leaf-400">commercial agriculture.</em></>}
        intro="Systems, equipment and services designed, specified and supported by Zarifa's engineering team. Each is sized and priced for your site, so request a quotation."
        image={ENGINEERING_IMAGE}
        crumbs={[["/catalogue", "Catalogue"]]}
      />
      <div className="container-z grid gap-10 py-14 lg:grid-cols-[1.5fr_1fr]">
        <div className="grid gap-6 sm:grid-cols-2">
          {CATALOGUE.map((p) => (
            <article key={p.slug} id={p.slug} className="card scroll-mt-24 overflow-hidden">
              <div className="relative aspect-[16/10]"><Image src={p.image} alt={p.title} fill sizes="(min-width:1024px) 30vw, (min-width:640px) 50vw, 100vw" className="object-cover" /></div>
              <div className="p-6">
                <p className="text-xs font-semibold uppercase tracking-wider text-forest-700">{p.group}</p>
                <h2 className="mt-1 text-xl">{p.title}</h2>
                <p className="mt-2 text-sm text-muted">{p.benefit}</p>
                <ul className="mt-4 space-y-2">
                  {p.features.map((f) => <li key={f} className="flex items-start gap-2 text-sm"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-forest-700" /> {f}</li>)}
                </ul>
                <Link href={`/catalogue?item=${p.slug}#consult`} className="btn-light btn-sm mt-5">Request quotation</Link>
              </div>
            </article>
          ))}
        </div>
        <div className="lg:sticky lg:top-24 lg:self-start">
          <ConsultCard key={chosen?.slug ?? "any"} title="Request a quotation" intro="Zarifa's engineers will size and cost a system for your site." message={message} />
          <p className="mt-4 px-2 text-sm text-muted">
            Looking for farm produce, inputs or livestock instead? Browse the <Link href="/marketplace" className="font-semibold text-forest-700 underline">Zarifa Agri Marketplace</Link>.
          </p>
        </div>
      </div>
    </>
  );
}
