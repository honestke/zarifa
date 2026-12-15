import { notFound } from "next/navigation";
import { requireSeller } from "@/lib/auth";
import { getRepo } from "@/lib/db";
import { ListingForm } from "@/components/forms/listing-form";

export const metadata = { title: "Edit product" };

export default async function EditListingPage(props: PageProps<"/dashboard/listings/[id]/edit">) {
  const { id } = await props.params;
  const user = await requireSeller(`/dashboard/listings/${id}/edit`);
  const repo = await getRepo();
  const l = await repo.getListing(id);
  if (!l || (l.sellerId !== user.id && user.profile.role !== "admin")) notFound();
  const categories = await repo.listCategories(true);
  return (
    <div>
      <h1 className="text-3xl">Edit product</h1>
      <p className="mt-1 text-sm text-muted">Changing the name, description, category or photos of a live product sends it back for a quick review.</p>
      <div className="mt-6"><ListingForm listing={l} categories={categories} profile={user.profile} /></div>
    </div>
  );
}
