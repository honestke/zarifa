import { requireAdmin } from "@/lib/auth";
import Image from "next/image";
import { getRepo } from "@/lib/db";
import { deleteCategoryAction, saveCategoryAction } from "@/app/actions/admin";
import { ActionForm } from "@/components/forms/action-form";
import { ConfirmButton } from "@/components/confirm-button";
import type { Category } from "@/lib/types";

export default async function AdminCategories() {
  await requireAdmin(); // layouts and pages render in parallel: every page must guard itself
  const repo = await getRepo();
  const [cats, counts] = await Promise.all([repo.listCategories(true), repo.listingCounts()]);
  return (
    <div>
      <h1 className="text-3xl">Categories</h1>
      <p className="mt-1 text-sm text-muted">Each category gets its own browsing page. Categories that have listings are deactivated instead of deleted.</p>
      <details className="card mt-6 p-5">
        <summary className="cursor-pointer font-semibold">+ Add a category</summary>
        <div className="mt-4"><CatForm /></div>
      </details>
      <ul className="mt-4 grid gap-3">
        {cats.map((c) => (
          <li key={c.slug} className="card p-4">
            <details>
              <summary className="flex cursor-pointer list-none items-center gap-4">
                <span className="relative h-12 w-16 shrink-0 overflow-hidden rounded-lg bg-sand">{c.image && <Image src={c.image} alt="" fill sizes="64px" className="object-cover" />}</span>
                <span className="flex-1"><span className="block font-semibold">{c.name}</span><span className="text-xs text-muted">/{c.slug} · {counts.byCategory[c.slug] ?? 0} live listings · order {c.sortOrder}</span></span>
                {!c.active && <span className="chip bg-charcoal/10">Hidden</span>}
                <span className="text-sm font-semibold text-forest-700">Edit</span>
              </summary>
              <div className="mt-4 border-t border-line pt-4">
                <CatForm c={c} />
                <form action={deleteCategoryAction} className="mt-3">
                  <input type="hidden" name="slug" value={c.slug} />
                  <ConfirmButton message={`Delete or deactivate "${c.name}"?`} className="btn-danger btn-sm">Delete / deactivate</ConfirmButton>
                </form>
              </div>
            </details>
          </li>
        ))}
      </ul>
    </div>
  );
}

function CatForm({ c }: { c?: Category }) {
  return (
    <ActionForm action={saveCategoryAction} submit={c ? "Save category" : "Add category"}>
      {c && <input type="hidden" name="slug" value={c.slug} />}
      <div className="grid gap-3 sm:grid-cols-[1fr_120px]">
        <label className="text-sm">Name<input name="name" defaultValue={c?.name} className="field mt-1" required /></label>
        <label className="text-sm">Sort order<input name="sortOrder" type="number" defaultValue={c?.sortOrder ?? 99} className="field mt-1" /></label>
      </div>
      <label className="text-sm">Description<input name="description" defaultValue={c?.description} className="field mt-1" /></label>
      <label className="text-sm">Image URL (Unsplash or uploaded image URL)<input name="image" defaultValue={c?.image} className="field mt-1" /></label>
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="active" defaultChecked={c?.active ?? true} className="accent-forest-700" /> Visible to buyers</label>
    </ActionForm>
  );
}
