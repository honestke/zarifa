import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getRepo } from "@/lib/db";
import { MarketplaceView } from "@/components/marketplace/marketplace-view";
import { PageHeader } from "@/components/page-header";
import { parseListingQuery } from "@/lib/search-params";

async function getCategory(slug: string) {
  return (await (await getRepo()).listCategories()).find((c) => c.slug === slug);
}

export async function generateMetadata(props: PageProps<"/categories/[slug]">): Promise<Metadata> {
  const c = await getCategory((await props.params).slug);
  return c ? { title: `${c.name} for sale in Kenya`, description: c.description } : {};
}

export default async function CategoryPage(props: PageProps<"/categories/[slug]">) {
  const { slug } = await props.params;
  const cat = await getCategory(slug);
  if (!cat) notFound();
  const q = parseListingQuery(await props.searchParams);
  return (
    <>
      <PageHeader eyebrow="Category" title={cat.name} intro={cat.description} image={cat.image} crumbs={[["/categories", "Categories"], [`/categories/${slug}`, cat.name]]} />
      <div className="container-z py-8 sm:py-10">
        <MarketplaceView q={q} action={`/categories/${slug}`} fixedCategory={slug} />
      </div>
    </>
  );
}
