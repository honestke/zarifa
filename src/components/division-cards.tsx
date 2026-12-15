import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { Division } from "@/lib/types";

const STATUS: Record<Division["status"], [string, string]> = {
  active: ["Live", "bg-leaf-100 text-forest-700"],
  enquiries: ["Taking enquiries", "bg-earth-100 text-earth-600"],
  "coming-soon": ["Coming soon", "bg-charcoal/10 text-charcoal"],
};

export function DivisionCards({ divisions }: { divisions: Division[] }) {
  return (
    <div className="mt-10 grid gap-5 md:grid-cols-3">
      {divisions.map((d) => {
        const [label, cls] = STATUS[d.status];
        const href = d.status === "active" && d.slug === "agri-marketplace" ? "/marketplace" : `/divisions/${d.slug}`;
        return (
          <Link key={d.slug} href={href} className="group card overflow-hidden transition hover:shadow-xl">
            <div className="relative aspect-[16/10] overflow-hidden bg-sand">
              {d.image && <Image src={d.image} alt="" fill sizes="(min-width:768px) 33vw, 100vw" className={`object-cover transition duration-500 group-hover:scale-105 ${d.status === "coming-soon" ? "grayscale-[60%]" : ""}`} />}
              <span className={`chip absolute top-3 left-3 ${cls}`}>{label}</span>
            </div>
            <div className="p-6">
              <h3 className="flex items-start justify-between gap-3 text-xl font-medium">
                {d.name}
                <ArrowUpRight className="h-5 w-5 shrink-0 text-forest-700 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </h3>
              <p className="mt-2 text-sm text-muted">{d.tagline}</p>
            </div>
          </Link>
        );
      })}
    </div>
  );
}
