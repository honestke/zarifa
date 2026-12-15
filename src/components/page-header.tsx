import Image from "next/image";
import Link from "next/link";
import { ChevronRight } from "lucide-react";

export function PageHeader({
  eyebrow,
  title,
  intro,
  image,
  crumbs = [],
  children,
}: {
  eyebrow?: string;
  title: React.ReactNode;
  intro?: React.ReactNode;
  image?: string;
  crumbs?: [string, string][];
  children?: React.ReactNode;
}) {
  return (
    <section className={`relative overflow-hidden ${image ? "bg-forest-900 text-white" : "border-b border-line bg-white"}`}>
      {image && (
        <>
          <Image src={image} alt="" fill priority sizes="100vw" className="object-cover opacity-35" />
          <div className="absolute inset-0 bg-gradient-to-r from-forest-950/90 to-forest-950/30" />
        </>
      )}
      <div className={`container-z relative ${image ? "py-16 sm:py-24" : "py-10 sm:py-12"}`}>
        {crumbs.length > 0 && (
          <nav aria-label="Breadcrumb" className={`mb-4 flex flex-wrap items-center gap-1 text-xs ${image ? "text-white/70" : "text-muted"}`}>
            <Link href="/" className="hover:underline">Home</Link>
            {crumbs.map(([href, label]) => (
              <span key={href} className="flex items-center gap-1">
                <ChevronRight className="h-3 w-3" />
                <Link href={href} className="hover:underline">{label}</Link>
              </span>
            ))}
          </nav>
        )}
        {eyebrow && <p className={`eyebrow ${image ? "!text-leaf-400 before:!bg-leaf-400" : ""}`}>{eyebrow}</p>}
        <h1 className={`mt-3 max-w-3xl text-4xl leading-[1.05] sm:text-5xl ${image ? "text-white" : ""}`}>{title}</h1>
        {intro && <p className={`mt-4 max-w-2xl text-lg ${image ? "text-white/75" : "text-muted"}`}>{intro}</p>}
        {children}
      </div>
    </section>
  );
}
