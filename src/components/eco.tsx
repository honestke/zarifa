import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ExternalLink, PlayCircle } from "lucide-react";
import { EnquiryForm } from "@/components/product/enquiry-form";
import { postUrl, type FieldPost, type Solution } from "@/lib/ecosystem";

export function SolutionCard({ s, index }: { s: Solution; index?: number }) {
  return (
    <Link href={`/solutions/${s.slug}`} className="group card overflow-hidden transition hover:-translate-y-0.5 hover:shadow-lg">
      <div className="relative aspect-[16/10] overflow-hidden">
        <Image src={s.image} alt={s.title} fill sizes="(min-width:1024px) 33vw, (min-width:640px) 50vw, 100vw" className="object-cover transition duration-500 group-hover:scale-105" />
        {index !== undefined && (
          <span className="absolute left-4 top-4 rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-forest-800">{String(index + 1).padStart(2, "0")}</span>
        )}
      </div>
      <div className="p-6">
        <h3 className="text-xl">{s.title}</h3>
        <p className="mt-2 text-sm leading-relaxed text-muted">{s.short}</p>
        <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-forest-700">
          Explore <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
        </span>
      </div>
    </Link>
  );
}

/** Consultation / quotation request, routed to Zarifa's enquiry inbox. */
export function ConsultCard({ title = "Request a consultation", intro, message }: { title?: string; intro?: string; message: string }) {
  return (
    <div id="consult" className="card scroll-mt-24 p-6 sm:p-8">
      <h2 className="text-2xl">{title}</h2>
      <p className="mt-2 text-sm text-muted">{intro ?? "Tell us about your farm or project. Zarifa's team will get back to you to scope it."}</p>
      <div className="mt-6">
        <EnquiryForm kind="services" showQuantity={false} defaultMessage={message} submitLabel="Send request" />
      </div>
    </div>
  );
}

export function FieldPostCard({ p, compact = false }: { p: FieldPost; compact?: boolean }) {
  const date = new Date(p.date).toLocaleDateString("en-KE", { day: "numeric", month: "short", year: "numeric" });
  return (
    <article className="card flex flex-col overflow-hidden">
      <a href={postUrl(p)} target="_blank" rel="noopener noreferrer" className="group relative block aspect-square overflow-hidden" aria-label={`Open "${p.title}" on Instagram`}>
        <Image src={p.image} alt={p.title} fill sizes="(min-width:1024px) 25vw, (min-width:640px) 50vw, 100vw" className="object-cover transition duration-500 group-hover:scale-105" />
        {p.video && <PlayCircle className="absolute inset-0 m-auto h-14 w-14 text-white drop-shadow-lg" />}
        <span className="absolute left-3 top-3 rounded-full bg-white/90 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-forest-800">{p.topic}</span>
      </a>
      <div className="flex flex-1 flex-col p-5">
        <p className="text-xs font-medium uppercase tracking-wider text-muted">{date}</p>
        <h3 className="mt-2 text-lg leading-snug">{p.title}</h3>
        {!compact && <p className="mt-2 text-sm leading-relaxed text-muted">{p.body}</p>}
        <a href={postUrl(p)} target="_blank" rel="noopener noreferrer" className="mt-auto inline-flex items-center gap-1.5 pt-4 text-sm font-semibold text-forest-700 hover:underline">
          View on Instagram <ExternalLink className="h-3.5 w-3.5" />
        </a>
      </div>
    </article>
  );
}

export function CtaBand({ title, body, primary, secondary }: { title: string; body: string; primary: [string, string]; secondary?: [string, string] }) {
  return (
    <section className="container-z pb-16 sm:pb-24">
      <div className="relative overflow-hidden rounded-[2rem] bg-forest-900 px-6 py-12 text-white sm:px-12 sm:py-16">
        <div className="max-w-2xl">
          <h2 className="h-section !text-white">{title}</h2>
          <p className="mt-4 text-white/75">{body}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href={primary[0]} className="btn-primary !bg-leaf-400 !text-forest-950 hover:!bg-leaf-500">{primary[1]}</Link>
            {secondary && <Link href={secondary[0]} className="btn-light">{secondary[1]}</Link>}
          </div>
        </div>
      </div>
    </section>
  );
}
