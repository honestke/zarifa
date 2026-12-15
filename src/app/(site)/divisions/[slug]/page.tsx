import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckCircle2 } from "lucide-react";
import { getRepo } from "@/lib/db";
import { PageHeader } from "@/components/page-header";
import { EnquiryForm } from "@/components/product/enquiry-form";

async function load(slug: string) {
  return (await (await getRepo()).getSettings()).divisions.find((d) => d.slug === slug);
}

export async function generateMetadata(props: PageProps<"/divisions/[slug]">): Promise<Metadata> {
  const d = await load((await props.params).slug);
  return d ? { title: d.name, description: d.tagline } : {};
}

export default async function DivisionPage(props: PageProps<"/divisions/[slug]">) {
  const d = await load((await props.params).slug);
  if (!d) notFound();
  return (
    <>
      <PageHeader eyebrow="Zarifa division" title={d.name} intro={d.tagline} image={d.image} crumbs={[["/divisions", "Divisions"], [`/divisions/${d.slug}`, d.name]]} />
      <div className="container-z grid gap-10 py-14 lg:grid-cols-[1.2fr_1fr]">
        <div>
          <p className="text-lg leading-relaxed text-charcoal/85">{d.summary}</p>
          {d.services.length > 0 && (
            <>
              <h2 className="mt-10 text-2xl">{d.status === "coming-soon" ? "Planned services" : "Services"}</h2>
              <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                {d.services.map((s) => (
                  <li key={s} className="card flex items-center gap-3 p-4 text-sm font-medium"><CheckCircle2 className="h-5 w-5 shrink-0 text-forest-700" /> {s}</li>
                ))}
              </ul>
            </>
          )}
          {d.slug === "agri-marketplace" && <Link href="/marketplace" className="btn-primary mt-8">Explore Marketplace</Link>}
          {d.slug === "engineering-solutions" && (
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/solutions" className="btn-primary">Explore all solutions</Link>
              <Link href="/catalogue" className="btn-light">Product catalogue</Link>
              <Link href="/flagship" className="btn-light">Flagship initiative</Link>
            </div>
          )}
        </div>
        <div className="card p-6 sm:p-8">
          {d.status === "coming-soon" ? (
            <>
              <h2 className="text-2xl">Coming soon</h2>
              <p className="mt-2 text-sm text-muted">This division is not yet open. Leave your details and we&apos;ll let you know when it launches.</p>
            </>
          ) : (
            <h2 className="text-2xl">Enquire about {d.name}</h2>
          )}
          <div className="mt-6">
            <EnquiryForm kind="services" showQuantity={false} defaultMessage={`I'm interested in ${d.name}.`} />
          </div>
        </div>
      </div>
    </>
  );
}
