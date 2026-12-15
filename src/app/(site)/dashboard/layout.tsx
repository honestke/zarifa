import { requireUser } from "@/lib/auth";
import { getRepo } from "@/lib/db";
import { sellerName } from "@/lib/format";
import { DashNav } from "@/components/dash-nav";
import { logoutAction } from "@/app/actions/auth";
import { LogOut } from "lucide-react";

export const metadata = { robots: { index: false } };

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser("/dashboard");
  const repo = await getRepo();
  const seller = user.profile.role !== "buyer";
  const newEnq = seller ? (await repo.sellerEnquiries(user.id)).filter((e) => e.status === "new").length : 0;
  const items = seller
    ? [
        { href: "/dashboard", label: "Overview" },
        { href: "/dashboard/listings", label: "My listings" },
        { href: "/dashboard/listings/new", label: "Publish product" },
        { href: "/dashboard/enquiries", label: "Buyer enquiries", badge: newEnq },
        { href: "/dashboard/profile", label: "Profile" },
      ]
    : [
        { href: "/dashboard", label: "Overview" },
        { href: "/dashboard/enquiries", label: "My enquiries" },
        { href: "/dashboard/profile", label: "Profile" },
      ];
  return (
    <div className="container-z grid grid-cols-1 gap-6 py-6 lg:grid-cols-[230px_1fr] lg:py-10">
      <aside className="lg:sticky lg:top-24 lg:self-start">
        <div className="mb-4 hidden lg:block">
          <p className="text-xs text-muted">{seller ? "Seller dashboard" : "My account"}</p>
          <p className="truncate font-semibold">{sellerName(user.profile)}</p>
        </div>
        <DashNav items={items} />
        <form action={logoutAction} className="mt-4 hidden lg:block">
          <button className="btn-ghost w-full !justify-start"><LogOut className="h-4 w-4" /> Log out</button>
        </form>
      </aside>
      <div className="min-w-0">{children}</div>
    </div>
  );
}
