import type { Metadata } from "next";
import { PageHeader } from "@/components/page-header";

export const metadata: Metadata = { title: "Marketplace rules", description: "Rules for buying and selling on Zarifa." };

const RULES = [
  ["List real products only", "Advertise goods or services you actually have or can supply, with honest photos, quantities and prices."],
  ["Use accurate locations", "Give your county, sub-county and trading town or market. Don't publish a home address — Zarifa shows only an approximate trading area."],
  ["Keep listings up to date", "Mark items as sold or pause listings when stock runs out, and update prices when they change."],
  ["No prohibited or unsafe items", "No stolen goods, banned agro-chemicals, uncertified seed sold as certified, sick animals, or anything illegal in Kenya."],
  ["Deal honestly", "Never ask for advance payment for goods you don't have. Zarifa removes misleading or fraudulent listings and may suspend accounts."],
  ["Buyers: stay safe", "Inspect goods before paying where possible, meet in public trading places, and report anything suspicious using the Report button."],
  ["Payments", "Zarifa currently does not process payments. Buyers and sellers agree on payment and delivery directly."],
] as const;

export default function RulesPage() {
  return (
    <>
      <PageHeader eyebrow="Trust & safety" title="Marketplace rules" intro="Simple rules that keep Zarifa useful and safe for everyone." crumbs={[["/marketplace-rules", "Rules"]]} />
      <div className="container-z max-w-3xl py-12">
        <ol className="space-y-4">
          {RULES.map(([t, d], i) => (
            <li key={t} className="card flex gap-4 p-5">
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-forest-700 text-sm font-bold text-white">{i + 1}</span>
              <div><p className="font-semibold">{t}</p><p className="mt-1 text-sm text-muted">{d}</p></div>
            </li>
          ))}
        </ol>
      </div>
    </>
  );
}
