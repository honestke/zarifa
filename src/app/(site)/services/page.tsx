import type { Metadata } from "next";
import { Boxes, Briefcase, Handshake, Truck } from "lucide-react";
import { getRepo } from "@/lib/db";
import { PageHeader } from "@/components/page-header";
import { EnquiryForm } from "@/components/product/enquiry-form";
import { IMAGES } from "@/lib/catalog";

export const metadata: Metadata = { title: "Bulk, logistics & partnership enquiries", description: "Bulk purchasing, logistics and delivery, partnerships and agricultural services enquiries on Zarifa." };

const ALL = [
  { kind: "bulk", mod: "bulkEnquiries", icon: Boxes, title: "Bulk purchasing", body: "Need large volumes — tonnes of maize, regular vegetable supply, weekly eggs? Tell us what, how much and where; we'll connect you with suitable sellers.", msg: "I'm looking to buy in bulk: (product, quantity, delivery county, timeline)" },
  { kind: "logistics", mod: "logistics", icon: Truck, title: "Logistics & delivery", body: "Arrange collection, transport and delivery between a seller's location and yours. Transporters can also register interest here.", msg: "I need transport for: (product, quantity, from, to, date)" },
  { kind: "partnership", mod: "partnerships", icon: Handshake, title: "Business partnerships", body: "Cooperatives, aggregators, processors, institutions and investors — let's discuss working together.", msg: "We'd like to discuss a partnership: (organisation, idea)" },
  { kind: "services", mod: "services", icon: Briefcase, title: "Agricultural services", body: "Advisory, farm systems and other agricultural services offered through Zarifa's divisions.", msg: "I'm interested in agricultural services: (what you need, location)" },
] as const;

export default async function ServicesPage(props: PageProps<"/services">) {
  const s = await (await getRepo()).getSettings();
  const kind = (await props.searchParams).kind;
  const items = ALL.filter((x) => s.modules[x.mod]);
  const active = items.find((x) => x.kind === kind) ?? items[0];
  return (
    <>
      <PageHeader eyebrow="Services & enquiries" title="Beyond single listings" intro="Bulk sourcing, transport, partnerships and services — one form, routed to the right team." image={IMAGES.truck} crumbs={[["/services", "Services"]]} />
      <div className="container-z grid gap-8 py-12 lg:grid-cols-[1fr_1.3fr]">
        <div className="grid gap-3 self-start">
          {items.map((x) => (
            <a key={x.kind} href={`/services?kind=${x.kind}#form`} className={`card flex gap-4 p-5 transition hover:shadow-md ${active?.kind === x.kind ? "!border-forest-700 ring-2 ring-forest-700/15" : ""}`}>
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-leaf-100 text-forest-700"><x.icon className="h-5 w-5" /></span>
              <span>
                <span className="block font-semibold">{x.title}</span>
                <span className="mt-1 block text-sm text-muted">{x.body}</span>
              </span>
            </a>
          ))}
        </div>
        {active ? (
          <div id="form" className="card scroll-mt-24 p-6 sm:p-8">
            <h2 className="text-2xl">{active.title} enquiry</h2>
            <div className="mt-6"><EnquiryForm key={active.kind} kind={active.kind} defaultMessage={active.msg} showQuantity={active.kind === "bulk"} /></div>
          </div>
        ) : (
          <p className="text-muted">Enquiry services will open soon.</p>
        )}
      </div>
    </>
  );
}
