import type { Metadata } from "next";
import { PageHeader } from "@/components/page-header";
import { SavedList } from "./saved-list";

export const metadata: Metadata = { title: "Saved products", robots: { index: false } };

export default function SavedPage() {
  return (
    <>
      <PageHeader eyebrow="Your shortlist" title="Saved products" intro="Products you save are kept on this device, so you don't need an account." crumbs={[["/saved", "Saved"]]} />
      <div className="container-z py-10">
        <SavedList />
      </div>
    </>
  );
}
