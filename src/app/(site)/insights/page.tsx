import type { Metadata } from "next";
import Link from "next/link";
import { LineChart, Lightbulb, Newspaper } from "lucide-react";
import { getRepo } from "@/lib/db";
import { fmtDate } from "@/lib/format";
import { PageHeader } from "@/components/page-header";
import { NewsletterForm } from "@/components/forms/newsletter-form";

export const metadata: Metadata = { title: "Market updates & insights", description: "Agricultural market updates, farming opportunities and insights from Zarifa." };

const KINDS = {
  market: { label: "Market update", icon: LineChart, mod: "marketUpdates" },
  opportunity: { label: "Opportunity", icon: Lightbulb, mod: "opportunities" },
  insight: { label: "News & insight", icon: Newspaper, mod: "insights" },
} as const;

export default async function InsightsPage() {
  const s = await (await getRepo()).getSettings();
  const posts = s.updates.filter((u) => s.modules[KINDS[u.kind].mod]);
  return (
    <>
      <PageHeader eyebrow="Agricultural intelligence" title="Market updates, opportunities & insights" intro="Market information and opportunities published by the Zarifa team." crumbs={[["/insights", "Insights"]]} />
      <div className="container-z py-12">
        {posts.length ? (
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {posts.map((p, i) => {
              const k = KINDS[p.kind];
              return (
                <article key={i} className="card p-6">
                  <p className="flex items-center gap-2 text-xs font-semibold text-forest-700 uppercase"><k.icon className="h-4 w-4" /> {k.label} · {fmtDate(p.date)}</p>
                  <h2 className="mt-3 text-xl">{p.title}</h2>
                  <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-muted">{p.body}</p>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="card mx-auto max-w-xl p-8 text-center">
            <LineChart className="mx-auto h-10 w-10 text-forest-700" />
            <p className="mt-4 font-display text-2xl">Coming soon</p>
            <p className="mt-2 text-sm text-muted">Market price updates and agricultural insights will be published here. Subscribe to hear when they launch.</p>
            <NewsletterForm />
            <Link href="/marketplace" className="btn-ghost mt-4">Browse the marketplace meanwhile</Link>
          </div>
        )}
      </div>
    </>
  );
}
