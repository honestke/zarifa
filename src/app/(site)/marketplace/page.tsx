import type { Metadata } from "next";
import { MarketplaceView } from "@/components/marketplace/marketplace-view";
import { PageHeader } from "@/components/page-header";
import { parseListingQuery } from "@/lib/search-params";

export const metadata: Metadata = {
  title: "Agricultural Marketplace",
  description: "Browse agricultural products for sale across Kenya: produce, livestock, inputs and equipment, filtered by county and price.",
};

export default async function MarketplacePage(props: PageProps<"/marketplace">) {
  const q = parseListingQuery(await props.searchParams);
  return (
    <>
      <PageHeader
        eyebrow="Marketplace"
        title={<>Agricultural products from <em className="text-forest-700">across Kenya</em></>}
        intro="Browse freely — no account needed. Filter by category, location and price, then contact sellers directly."
        crumbs={[["/marketplace", "Marketplace"]]}
      />
      <div className="container-z py-8 sm:py-10">
        <MarketplaceView q={q} action="/marketplace" />
      </div>
    </>
  );
}
