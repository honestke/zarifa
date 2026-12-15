import type { Metadata } from "next";
import Link from "next/link";
import { getRepo } from "@/lib/db";
import { IMAGES } from "@/lib/catalog";
import { nearestCounty } from "@/lib/kenya";
import { parseListingQuery } from "@/lib/search-params";
import { MarketplaceView } from "@/components/marketplace/marketplace-view";
import { LocateButton } from "@/components/marketplace/locate-button";
import { PageHeader } from "@/components/page-header";

export const metadata: Metadata = {
  title: "Find Agricultural Products Near Me",
  description: "Discover farm produce, inputs and equipment for sale near your location in Kenya.",
};

export default async function NearMePage(props: PageProps<"/near-me">) {
  const q = parseListingQuery(await props.searchParams);
  const { byCounty } = await (await getRepo()).listingCounts();
  const near = q.near ? nearestCounty(q.near) : null;
  const top = Object.entries(byCounty).sort((a, b) => b[1] - a[1]);
  return (
    <>
      <PageHeader
        eyebrow="Location-based discovery"
        title="Find products near you"
        intro={
          near
            ? `Showing the nearest listings to your location (around ${near.name} County). Markers show sellers' approximate trading areas.`
            : "Share your location to see the nearest sellers first, or pick a county. Markers show approximate trading areas — never home addresses."
        }
        image={IMAGES.hills}
        crumbs={[["/near-me", "Near me"]]}
      >
        <div className="mt-6 flex flex-wrap items-start gap-3">
          <LocateButton className="btn bg-leaf-500 text-forest-950 hover:bg-leaf-400" />
          {q.near && <Link href="/near-me" className="btn text-white ring-1 ring-white/30 hover:bg-white/10">Clear my location</Link>}
        </div>
        {top.length > 0 && (
          <div className="mt-6 flex flex-wrap gap-2">
            {top.map(([c, n]) => (
              <Link key={c} href={`/near-me?county=${encodeURIComponent(c)}`} className="chip bg-white/10 px-3 py-1.5 text-white ring-1 ring-white/20 hover:bg-white/20">
                {c} <span className="text-leaf-400">{n}</span>
              </Link>
            ))}
          </div>
        )}
      </PageHeader>
      <div className="container-z py-8 sm:py-10">
        <MarketplaceView q={{ ...q, sort: q.near && q.sort === "newest" ? "nearest" : q.sort }} action="/near-me" showMap />
      </div>
    </>
  );
}
