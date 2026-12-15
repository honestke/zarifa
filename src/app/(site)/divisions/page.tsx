import type { Metadata } from "next";
import { getRepo } from "@/lib/db";
import { IMAGES } from "@/lib/catalog";
import { PageHeader } from "@/components/page-header";
import { DivisionCards } from "@/components/division-cards";

export const metadata: Metadata = { title: "Zarifa divisions", description: "The business divisions of Zarifa." };

export default async function DivisionsPage() {
  const s = await (await getRepo()).getSettings();
  return (
    <>
      <PageHeader eyebrow="The Zarifa group" title="Our divisions" intro="Zarifa is a business platform with agriculture as its flagship. Each division has its own focus." image={IMAGES.hills} crumbs={[["/divisions", "Divisions"]]} />
      <div className="container-z pb-16"><DivisionCards divisions={s.divisions} /></div>
    </>
  );
}
