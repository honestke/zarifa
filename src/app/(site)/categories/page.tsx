import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getRepo } from "@/lib/db";
import { PageHeader } from "@/components/page-header";

export const metadata: Metadata = { title: "Agricultural Products by Category", description: "Browse Zarifa's agricultural product categories." };

export default async function CategoriesPage() {
  const repo = await getRepo();
  const [cats, counts] = await Promise.all([repo.listCategories(), repo.listingCounts()]);
  return (
    <>
      <PageHeader eyebrow="Agricultural products" title="Browse by category" intro="From fresh produce to tractors — choose a category to see what's available and where." crumbs={[["/categories", "Categories"]]} />
      <div className="container-z grid gap-5 py-10 sm:grid-cols-2 lg:grid-cols-3">
        {cats.map((c) => (
          <Link key={c.slug} href={`/categories/${c.slug}`} className="group card overflow-hidden transition hover:shadow-xl">
            <div className="relative aspect-[16/9] overflow-hidden bg-sand">
              <Image src={c.image} alt="" fill sizes="(min-width:1024px) 33vw, (min-width:640px) 50vw, 100vw" className="object-cover transition duration-500 group-hover:scale-105" />
            </div>
            <div className="flex items-start justify-between gap-4 p-5">
              <div>
                <h2 className="text-xl">{c.name}</h2>
                <p className="mt-1 text-sm text-muted">{c.description}</p>
              </div>
              <span className="chip shrink-0 bg-leaf-100 text-forest-700">{counts.byCategory[c.slug] ?? 0}</span>
            </div>
            <p className="flex items-center gap-1 px-5 pb-5 text-sm font-semibold text-forest-700">Browse <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" /></p>
          </Link>
        ))}
      </div>
    </>
  );
}
