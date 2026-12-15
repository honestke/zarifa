"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { ChevronDown, Heart, LayoutDashboard, LogOut, Menu, Shield, User, X } from "lucide-react";
import { Logo } from "./logo";
import { logoutAction } from "@/app/actions/auth";
import { useSaved } from "./saved-store";

export const NAV = [
  { href: "/", label: "Home", short: "Home" },
  { href: "/about", label: "About Zarifa", short: "About" },
  { href: "/marketplace", label: "Marketplace", short: "Marketplace" },
  { href: "/solutions", label: "Solutions", short: "Solutions" },
  { href: "/near-me", label: "Find Products Near Me", short: "Near Me" },
  { href: "/sell", label: "Sell on Zarifa", short: "Sell" },
  { href: "/contact", label: "Contact", short: "Contact" },
];

/** Secondary pages, under "More" on desktop. */
export const MORE = [
  { href: "/flagship", label: "Flagship Initiatives" },
  { href: "/projects", label: "Projects" },
  { href: "/catalogue", label: "Product Catalogue" },
  { href: "/research", label: "Research & Innovation" },
  { href: "/partners", label: "Partners" },
  { href: "/news", label: "News & Field Journal" },
  { href: "/careers", label: "Careers" },
  { href: "/categories", label: "Product Categories" },
  { href: "/divisions", label: "Our Divisions" },
];

type U = { name: string; role: "buyer" | "seller" | "admin" } | null;

export function SiteHeader({ user }: { user: U }) {
  const path = usePathname();
  // Menu closes automatically on navigation: it is "open" only for the path it was opened on.
  const [openPath, setOpenPath] = useState<string | null>(null);
  const open = openPath === path;
  const [morePath, setMorePath] = useState<string | null>(null);
  const moreOpen = morePath === path;
  useEffect(() => {
    if (!moreOpen) return;
    const close = (e: MouseEvent | KeyboardEvent) => {
      if (e instanceof KeyboardEvent ? e.key === "Escape" : !(e.target as Element).closest("[data-more]")) setMorePath(null);
    };
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", close);
    };
  }, [moreOpen]);
  const saved = useSaved();
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
  }, [open]);

  const active = (href: string) => (href === "/" ? path === "/" : path.startsWith(href));

  return (
    <header className="sticky top-0 z-50 border-b border-line/80 bg-cream/90 backdrop-blur-md">
      <div className="container-z flex h-16 items-center gap-4 lg:h-[72px]">
        <Logo />
        <nav className="ml-4 hidden items-center gap-0.5 xl:flex" aria-label="Main">
          {NAV.slice(1).map((n) => n.href === "/contact" ? (
            <div key="more" className="flex items-center">
              <div className="relative" data-more>
                <button
                  type="button"
                  onClick={() => setMorePath(moreOpen ? null : path)}
                  aria-expanded={moreOpen}
                  className={`flex items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-2 text-[13.5px] font-medium transition hover:text-forest-700 ${MORE.some((m) => active(m.href)) ? "text-forest-700" : "text-charcoal/80"}`}
                >
                  More <ChevronDown className={`h-3.5 w-3.5 transition ${moreOpen ? "rotate-180" : ""}`} />
                </button>
                {moreOpen && (
                  <div className="absolute left-0 top-full mt-2 w-64 rounded-2xl border border-line bg-white p-2 shadow-xl">
                    {MORE.map((m) => (
                      <Link key={m.href} href={m.href} className={`block rounded-xl px-3 py-2.5 text-sm font-medium hover:bg-leaf-50 ${active(m.href) ? "text-forest-700" : "text-charcoal"}`}>
                        {m.label}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
              <NavLink n={n} active={active(n.href)} />
            </div>
          ) : (
            <NavLink key={n.href} n={n} active={active(n.href)} />
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-1.5">
          <Link href="/saved" className="btn-ghost relative !px-3" aria-label={`Saved products (${saved.length})`}>
            <Heart className="h-5 w-5" />
            {saved.length > 0 && (
              <span className="absolute top-1 right-1 grid h-4 min-w-4 place-items-center rounded-full bg-earth-500 px-1 text-[10px] font-bold text-white">
                {saved.length}
              </span>
            )}
          </Link>
          {user ? (
            <div className="hidden items-center gap-1.5 sm:flex">
              {user.role === "admin" && (
                <Link href="/admin" className="btn-ghost !px-3" title="Admin">
                  <Shield className="h-4 w-4" /> Admin
                </Link>
              )}
              <Link href="/dashboard" className="btn-light">
                <LayoutDashboard className="h-4 w-4" /> {user.role === "buyer" ? "My account" : "Dashboard"}
              </Link>
            </div>
          ) : (
            <Link href="/login" className="btn-ghost hidden sm:inline-flex">
              <User className="h-4 w-4" /> <span className="whitespace-nowrap">Login / Register</span>
            </Link>
          )}
          <Link href="/marketplace" className="btn-primary hidden whitespace-nowrap md:inline-flex">
            Explore Marketplace
          </Link>
          <button className="btn-ghost !px-3 xl:hidden" onClick={() => setOpenPath(open ? null : path)} aria-expanded={open} aria-label="Menu">
            {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {/* absolute, not fixed: the header's backdrop-filter makes it the containing block for fixed children */}
      {open && (
        <div className="absolute inset-x-0 top-full h-[calc(100dvh-4rem)] overflow-y-auto border-t border-line bg-cream lg:h-[calc(100dvh-72px)] xl:hidden">
          <nav className="container-z flex flex-col py-4" aria-label="Mobile">
            {NAV.map((n) => (
              <Link
                key={n.href}
                href={n.href}
                className={`border-b border-line/70 py-4 text-lg font-medium ${active(n.href) ? "text-forest-700" : "text-charcoal"}`}
              >
                {n.label}
              </Link>
            ))}
            <p className="mt-6 text-xs font-semibold uppercase tracking-[0.2em] text-muted">More from Zarifa</p>
            <div className="grid grid-cols-2 gap-x-4 border-b border-line/70 py-2">
              {MORE.map((m) => (
                <Link key={m.href} href={m.href} className={`py-2.5 text-[15px] font-medium ${active(m.href) ? "text-forest-700" : "text-charcoal"}`}>{m.label}</Link>
              ))}
            </div>
            <Link href="/saved" className="border-b border-line/70 py-4 text-lg font-medium">
              Saved products {saved.length > 0 && `(${saved.length})`}
            </Link>
            <div className="mt-6 grid gap-3">
              <Link href="/marketplace" className="btn-primary">Explore Marketplace</Link>
              {user ? (
                <>
                  <Link href="/dashboard" className="btn-light">{user.role === "buyer" ? "My account" : "Seller dashboard"}</Link>
                  {user.role === "admin" && <Link href="/admin" className="btn-light">Admin dashboard</Link>}
                  <form action={logoutAction}>
                    <button className="btn-ghost w-full"><LogOut className="h-4 w-4" /> Log out</button>
                  </form>
                </>
              ) : (
                <>
                  <Link href="/login" className="btn-light">Login</Link>
                  <Link href="/register" className="btn-ghost">Create an account</Link>
                </>
              )}
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}

function NavLink({ n, active }: { n: (typeof NAV)[number]; active: boolean }) {
  return (
    <Link
      href={n.href}
      title={n.label}
      className={`whitespace-nowrap rounded-full px-2.5 py-2 text-[13.5px] font-medium transition hover:text-forest-700 ${active ? "text-forest-700" : "text-charcoal/80"}`}
    >
      <span className="2xl:hidden">{n.short}</span>
      <span className="hidden 2xl:inline">{n.label}</span>
    </Link>
  );
}
