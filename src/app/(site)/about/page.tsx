import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Compass, Eye, Handshake, Layers, Sprout, Target } from "lucide-react";
import { IMAGES } from "@/lib/catalog";
import { PageHeader } from "@/components/page-header";

export const metadata: Metadata = { title: "About Zarifa", description: "Zarifa's purpose, vision and mission: making agricultural trade in Kenya more accessible." };

const BLOCKS = [
  [Sprout, "Who we are", "Zarifa is a Kenyan business platform with agriculture at its core. Its first division, the Zarifa Agri Marketplace, connects farmers, agricultural suppliers, traders, businesses and buyers."],
  [Eye, "Our vision", "A Kenya — and in time an East Africa — where any farmer can reach a fair buyer, and any buyer can find the produce they need, wherever they are."],
  [Target, "Our mission", "To make agricultural trade more accessible by improving product discovery, connecting buyers and sellers directly, and making market information easier to find."],
  [Layers, "What we do", "We run a location-based marketplace for produce, livestock, inputs and equipment; handle bulk, logistics and partnership enquiries; and are building market information services."],
  [Compass, "Our approach", "Mobile first, simple to use, and honest. Zarifa connects rather than owns: we don't need farms, warehouses or stock to create value — we make the introduction."],
  [Handshake, "Why Zarifa exists", "Too often a farmer with a full store can't find a buyer while a buyer a few counties away can't find supply. Better information on what is available, where, and at what price, closes that gap."],
] as const;

export default function AboutPage() {
  return (
    <>
      <PageHeader
        eyebrow="About Zarifa"
        title={<>Making agricultural trade <em className="text-leaf-400">more accessible.</em></>}
        intro="Zarifa is building the place where Kenya's farmers, suppliers and buyers find each other."
        image={IMAGES.tea}
        crumbs={[["/about", "About"]]}
      />
      <section className="section">
        <div className="container-z grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {BLOCKS.map(([Icon, title, body]) => (
            <div key={title} className="card p-7">
              <span className="grid h-11 w-11 place-items-center rounded-xl bg-leaf-100 text-forest-700"><Icon className="h-5 w-5" /></span>
              <h2 className="mt-4 text-2xl">{title}</h2>
              <p className="mt-3 leading-relaxed text-muted">{body}</p>
            </div>
          ))}
        </div>
      </section>
      <section className="section bg-white">
        <div className="container-z grid items-center gap-10 lg:grid-cols-2">
          <div className="relative aspect-[4/3] overflow-hidden rounded-[2rem]">
            <Image src={IMAGES.seedlingHands} alt="Hands holding a young seedling" fill sizes="(min-width:1024px) 50vw, 100vw" className="object-cover" />
          </div>
          <div>
            <p className="eyebrow">How we create value</p>
            <h2 className="h-section mt-3">We connect the farmer with 100 bags in Kitale to the buyer who needs 100 bags in Nairobi.</h2>
            <p className="mt-4 text-muted">
              Zarifa doesn&apos;t take ownership of products. Sellers keep control of their goods and prices; buyers deal with them directly. Over time we will add market prices, agricultural insights and smarter product discovery.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/marketplace" className="btn-primary">Explore Marketplace</Link>
              <Link href="/divisions" className="btn-light">Our divisions</Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
