import type { Metadata } from "next";
import Link from "next/link";
import { Clock, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { getRepo } from "@/lib/db";
import { whatsappLink } from "@/lib/format";
import { PageHeader } from "@/components/page-header";
import { ContactForm } from "@/components/forms/contact-form";
import { TOPICS } from "@/lib/contact-topics";
import { INSTAGRAM_URL } from "@/lib/ecosystem";
import { InstagramIcon } from "@/components/icons";

export const metadata: Metadata = { title: "Contact Zarifa", description: "Get in touch with the Zarifa team." };

export default async function ContactPage(props: PageProps<"/contact">) {
  const topic = (await props.searchParams).topic;
  const subject = typeof topic === "string" ? TOPICS[topic] : undefined;
  const s = await (await getRepo()).getSettings();
  const c = s.contact;
  const rows = [
    c.phone && [Phone, "Customer care", c.phone, `tel:${c.phone.replace(/\s/g, "")}`],
    c.whatsapp && [MessageCircle, "WhatsApp", `+${c.whatsapp}`, whatsappLink(c.whatsapp, "Hello Zarifa,")],
    c.email && [Mail, "Email", c.email, `mailto:${c.email}`],
    c.address && [MapPin, "Office", c.address, null],
    c.hours && [Clock, "Hours", c.hours, null],
  ].filter(Boolean) as [typeof Phone, string, string, string | null][];
  return (
    <>
      <PageHeader eyebrow="Contact" title="Talk to the Zarifa team" intro="Farm projects, consultations, partnerships, buying or selling — the door is open." crumbs={[["/contact", "Contact"]]} />
      <div className="container-z grid gap-8 py-12 lg:grid-cols-[1fr_1.4fr]">
        <div className="space-y-4">
          {rows.length ? (
            rows.map(([Icon, label, value, href]) => (
              <div key={label} className="card flex items-center gap-4 p-5">
                <span className="grid h-11 w-11 place-items-center rounded-xl bg-leaf-100 text-forest-700"><Icon className="h-5 w-5" /></span>
                <div>
                  <p className="text-xs text-muted">{label}</p>
                  {href ? <a href={href} className="font-semibold hover:text-forest-700" target={href.startsWith("http") ? "_blank" : undefined} rel="noopener noreferrer">{value}</a> : <p className="font-semibold">{value}</p>}
                </div>
              </div>
            ))
          ) : (
            <div className="card p-6 text-sm text-muted">Use the form and the team will reply by email or phone.</div>
          )}
          <a href={s.social.instagram || INSTAGRAM_URL} target="_blank" rel="noopener noreferrer" className="card flex items-center gap-4 p-5 transition hover:shadow-md">
            <span className="grid h-11 w-11 place-items-center rounded-xl bg-leaf-100 text-forest-700"><InstagramIcon /></span>
            <div>
              <p className="text-xs text-muted">Instagram</p>
              <p className="font-semibold">@zarifa.systems</p>
            </div>
          </a>
          <div className="card p-6">
            <p className="font-semibold">Looking for a product or a seller?</p>
            <p className="mt-1 text-sm text-muted">Contact sellers directly from any product page. For bulk sourcing, logistics or partnerships use our <Link href="/services" className="font-semibold text-forest-700 underline">enquiry forms</Link>.</p>
          </div>
        </div>
        <div className="card p-6 sm:p-8">
          <h2 className="text-2xl">Send a message</h2>
          <div className="mt-6"><ContactForm subject={subject} /></div>
        </div>
      </div>
    </>
  );
}
