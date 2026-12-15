import { requireAdmin } from "@/lib/auth";
import { getRepo } from "@/lib/db";
import { DashNav } from "@/components/dash-nav";
import { BACKEND } from "@/lib/backend";

export const metadata = { title: "Admin", robots: { index: false } };

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  const s = await (await getRepo()).stats();
  const verif = (await (await getRepo()).listProfiles({ verification: true })).length;
  return (
    <div className="container-z grid grid-cols-1 gap-6 py-6 lg:grid-cols-[230px_1fr] lg:py-10">
      <aside className="lg:sticky lg:top-24 lg:self-start">
        <p className="mb-4 hidden text-xs font-semibold tracking-[0.2em] text-forest-700 uppercase lg:block">Zarifa admin</p>
        <DashNav
          items={[
            { href: "/admin", label: "Overview" },
            { href: "/admin/listings", label: "Listings & moderation", badge: s.pendingListings },
            { href: "/admin/reports", label: "Reported listings", badge: s.openReports },
            { href: "/admin/users", label: "Users & sellers", badge: verif },
            { href: "/admin/enquiries", label: "Enquiries & messages", badge: s.newMessages },
            { href: "/admin/categories", label: "Categories" },
            { href: "/admin/content", label: "Site content & settings" },
          ]}
        />
        {BACKEND === "local" && (
          <p className="mt-4 hidden rounded-xl bg-amber-50 p-3 text-xs text-amber-900 ring-1 ring-amber-200 lg:block">
            Running on the local development backend. Connect Supabase for production.
          </p>
        )}
      </aside>
      <div className="min-w-0">{children}</div>
    </div>
  );
}
