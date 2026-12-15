import { getSessionUser } from "@/lib/auth";
import { getRepo } from "@/lib/db";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { sellerName } from "@/lib/format";
import { EPHEMERAL } from "@/lib/backend";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const repo = await getRepo();
  const [user, settings, categories] = await Promise.all([getSessionUser(), repo.getSettings(), repo.listCategories()]);
  return (
    <div className="flex min-h-dvh flex-col">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[60] focus:rounded-full focus:bg-white focus:px-4 focus:py-2">
        Skip to content
      </a>
      {EPHEMERAL && (
        <div className="bg-earth-600 px-4 py-2 text-center text-xs font-medium text-cream sm:text-sm">
          Preview site: accounts, listings and enquiries are not saved permanently yet.
        </div>
      )}
      <SiteHeader user={user ? { name: sellerName(user.profile), role: user.profile.role } : null} />
      <main id="main" className="flex-1">{children}</main>
      <SiteFooter settings={settings} categories={categories} />
    </div>
  );
}
