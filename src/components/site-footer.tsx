import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import type { Category, SiteSettings } from "@/lib/types";
import { Logo } from "./logo";
import { NewsletterForm } from "./forms/newsletter-form";
import { INSTAGRAM_URL } from "@/lib/ecosystem";

export function SiteFooter({ settings, categories }: { settings: SiteSettings; categories: Category[] }) {
  const c = settings.contact;
  // Instagram falls back to Zarifa's account until set in Admin → Content.
  const social = Object.entries({ ...settings.social, instagram: settings.social.instagram || INSTAGRAM_URL }).filter(([, v]) => v);
  const year = new Date().getFullYear();
  return (
    <footer className="mt-auto bg-forest-950 text-white/80">
      <div className="container-z grid gap-12 py-16 sm:grid-cols-2 lg:grid-cols-[1.3fr_1fr_1fr_1fr_1fr]">
        <div>
          <Logo light />
          <p className="mt-5 max-w-sm text-sm leading-relaxed text-white/65">
            A Kenyan agricultural innovation and engineering company, and the Zarifa Agri Marketplace connecting farmers, suppliers and buyers across Kenya.
          </p>
          <div className="mt-6 space-y-2 text-sm">
            {c.phone && (
              <a href={`tel:${c.phone.replace(/\s/g, "")}`} className="flex items-center gap-2 hover:text-white">
                <Phone className="h-4 w-4 text-leaf-400" /> {c.phone}
              </a>
            )}
            {c.email && (
              <a href={`mailto:${c.email}`} className="flex items-center gap-2 hover:text-white">
                <Mail className="h-4 w-4 text-leaf-400" /> {c.email}
              </a>
            )}
            {c.address && (
              <p className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-leaf-400" /> {c.address}
              </p>
            )}
          </div>
          {social.length > 0 && (
            <div className="mt-5 flex flex-wrap gap-3 text-sm">
              {social.map(([k, v]) => (
                <a key={k} href={v} target="_blank" rel="noopener noreferrer" className="capitalize text-white/70 hover:text-white">
                  {k === "x" ? "X" : k}
                </a>
              ))}
            </div>
          )}
        </div>
        <FooterCol
          title="Marketplace"
          links={[
            ["/marketplace", "Browse all products"],
            ["/near-me", "Find products near me"],
            ...categories.slice(0, 4).map((x) => [`/categories/${x.slug}`, x.name] as [string, string]),
          ]}
        />
        <FooterCol
          title="Solutions"
          links={[
            ["/solutions", "All solutions"],
            ["/catalogue", "Product catalogue"],
            ["/flagship", "Flagship initiatives"],
            ["/projects", "Projects"],
            ["/research", "Research & innovation"],
            ["/contact?topic=consultation", "Request a consultation"],
          ]}
        />
        <FooterCol
          title="Zarifa"
          links={[
            ["/about", "About Zarifa"],
            ["/divisions", "Our divisions"],
            ["/partners", "Partners"],
            ["/news", "News & field journal"],
            ["/careers", "Careers"],
            ["/services", "Bulk & logistics enquiries"],
            ["/contact", "Contact us"],
          ]}
        />
        <div>
          <FooterCol
            title="Sellers"
            links={[
              ["/sell", "Sell on Zarifa"],
              ["/register?role=seller", "Create seller account"],
              ["/dashboard", "Seller dashboard"],
              ["/marketplace-rules", "Marketplace rules"],
            ]}
          />
          <div className="mt-8">
            <p className="text-sm font-semibold text-white">Get updates</p>
            <NewsletterForm dark />
          </div>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="container-z flex flex-col gap-2 py-6 text-xs text-white/50 sm:flex-row sm:justify-between">
          <p>© {year} Zarifa. All rights reserved.</p>
          <p>Prices in Kenyan Shillings (KSh). Buyers and sellers agree payment and delivery directly.</p>
        </div>
      </div>
    </footer>
  );
}

function FooterCol({ title, links }: { title: string; links: [string, string][] }) {
  return (
    <div>
      <p className="text-sm font-semibold text-white">{title}</p>
      <ul className="mt-4 space-y-2.5 text-sm">
        {links.map(([href, label]) => (
          <li key={href}>
            <Link href={href} className="text-white/65 transition hover:text-white">
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
