import type { MetadataRoute } from "next";
import { getRepo } from "@/lib/db";
import { SITE_URL } from "@/lib/site";
import { SOLUTIONS } from "@/lib/ecosystem";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const repo = await getRepo();
  const [cats, listings, settings] = await Promise.all([repo.listCategories(), repo.searchListings({ pageSize: 5000 }), repo.getSettings()]);
  const pages = ["", "/about", "/marketplace", "/categories", "/near-me", "/sell", "/contact", "/divisions", "/services", "/insights", "/marketplace-rules", "/solutions", "/catalogue", "/flagship", "/projects", "/research", "/partners", "/news", "/careers"];
  return [
    ...pages.map((p) => ({ url: `${SITE_URL}${p}`, changeFrequency: "daily" as const })),
    ...cats.map((c) => ({ url: `${SITE_URL}/categories/${c.slug}`, changeFrequency: "daily" as const })),
    ...SOLUTIONS.map((x) => ({ url: `${SITE_URL}/solutions/${x.slug}` })),
    ...settings.divisions.map((d) => ({ url: `${SITE_URL}/divisions/${d.slug}` })),
    ...listings.items.filter((l) => !l.isSample).map((l) => ({ url: `${SITE_URL}/products/${l.slug}`, lastModified: l.updatedAt })),
  ];
}
