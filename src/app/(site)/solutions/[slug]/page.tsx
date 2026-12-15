import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckCircle2 } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { ConsultCard, SolutionCard } from "@/components/eco";
import { catalogueBySlug, SOLUTIONS, solutionBySlug } from "@/lib/ecosystem";

export function generateStaticParams() {
  return SOLUTIONS.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata(props: PageProps<"/solutions/[slug]">): Promise<Metadata> {
  const s = solutionBySlug((await props.params).slug);
  return s ? { title: s.title, description: s.intro, openGraph: { images: [s.image] } } : {};
}

export default async function SolutionPage(props: PageProps<"/solutions/[slug]">) {
  const s = solutionBySlug((await props.params).slug);
  if (!s) notFound();
  const products = s.catalogue.map(catalogueBySlug).filter((x) => !!x);
  const others = SOLUTIONS.filter((x) => x.slug !== s.slug).slice(0, 3);
  return (
    <>
      <PageHeader eyebrow="Solution" title={s.title} intro={s.intro} image={s.image} crumbs={[["/solutions", "Solutions"], [`/solutions/${s.slug}`, s.title]]} />
      <div className="container-z grid gap-10 py-14 lg:grid-cols-[1.2fr_1fr]">
        <div className="min-w-0">
          <h2 className="text-2xl">What Zarifa delivers</h2>
          <ul className="mt-5 grid gap-3 sm:grid-cols-2">
            {s.offerings.map((o) => (
              <li key={o} className="card flex items-center gap-3 p-4 text-sm font-medium"><CheckCircle2 className="h-5 w-5 shrink-0 text-forest-700" /> {o}</li>
            ))}
          </ul>
          <div className="relative mt-10 aspect-[16/9] overflow-hidden rounded-[1.5rem]">
            <Image src={s.image} alt={s.title} fill sizes="(min-width:1024px) 55vw, 100vw" className="object-cover" />
          </div>
          {products.length > 0 && (
            <>
              <h2 className="mt-12 text-2xl">Related products & services</h2>
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                {products.map((p) => (
                  <Link key={p.slug} href={`/catalogue#${p.slug}`} className="card flex gap-4 p-4 transition hover:shadow-md">
                    <span className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl"><Image src={p.image} alt="" fill sizes="64px" className="object-cover" /></span>
                    <span>
                      <span className="block text-xs font-semibold uppercase tracking-wider text-forest-700">{p.group}</span>
                      <span className="mt-0.5 block font-semibold">{p.title}</span>
                      <span className="mt-0.5 block text-sm text-muted">{p.benefit}</span>
                    </span>
                  </Link>
                ))}
              </div>
            </>
          )}
        </div>
        <div className="lg:sticky lg:top-24 lg:self-start">
          <ConsultCard title={`Enquire about ${s.title}`} message={`I'm interested in ${s.title}. (Farm or project location, size, what you'd like to achieve)`} />
        </div>
      </div>
      <section className="section bg-white">
        <div className="container-z">
          <p className="eyebrow">More solutions</p>
          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {others.map((o) => <SolutionCard key={o.slug} s={o} />)}
          </div>
          <Link href="/solutions" className="btn-light mt-8">All solutions</Link>
        </div>
      </section>
    </>
  );
}
