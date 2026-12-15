import { requireSeller } from "@/lib/auth";
import { getRepo } from "@/lib/db";
import { ListingForm } from "@/components/forms/listing-form";

export const metadata = { title: "Publish a product" };

export default async function NewListingPage() {
  const user = await requireSeller("/dashboard/listings/new");
  const repo = await getRepo();
  const [categories, settings] = await Promise.all([repo.listCategories(), repo.getSettings()]);
  return (
    <div>
      <h1 className="text-3xl">Publish a product</h1>
      <p className="mt-1 text-sm text-muted">
        {settings.moderation.requireApproval ? "New products are reviewed by Zarifa before they go live." : "Your product goes live as soon as you publish."}
      </p>
      <div className="mt-6"><ListingForm categories={categories} profile={user.profile} /></div>
    </div>
  );
}
