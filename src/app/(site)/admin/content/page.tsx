import { requireAdmin } from "@/lib/auth";
import { getRepo } from "@/lib/db";
import { fmtDate } from "@/lib/format";
import { removeSamplesAction, saveSettingsAction, seedSupabaseAction } from "@/app/actions/admin";
import { BACKEND } from "@/lib/backend";
import { ActionForm } from "@/components/forms/action-form";
import { ConfirmButton } from "@/components/confirm-button";

const MODULES: [string, string][] = [
  ["bulkEnquiries", "Bulk purchasing enquiries"],
  ["logistics", "Logistics & delivery enquiries"],
  ["partnerships", "Business partnership enquiries"],
  ["services", "Agricultural services enquiries"],
  ["marketUpdates", "Market updates (Insights page)"],
  ["opportunities", "Farming opportunities (Insights page)"],
  ["insights", "Agricultural news & insights (Insights page)"],
];

export default async function AdminContent() {
  await requireAdmin(); // layouts and pages render in parallel: every page must guard itself
  const s = await (await getRepo()).getSettings();
  return (
    <div className="grid gap-6">
      <h1 className="text-3xl">Site content & settings</h1>

      <Card title="Data setup" intro={BACKEND === "supabase" ? "Load default categories and settings into Supabase. Sample listings are optional and always labelled as samples." : "Local development backend: default categories, settings and sample listings are already loaded."}>
        {BACKEND === "supabase" && (
          <ActionForm action={seedSupabaseAction} submit="Load default data">
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="samples" className="accent-forest-700" /> Also load sample sellers and listings (marked &ldquo;Sample listing&rdquo;)</label>
          </ActionForm>
        )}
        <form action={removeSamplesAction} className="mt-4">
          <ConfirmButton message="Delete all sample listings? Real listings are not affected." className="btn-danger btn-sm">Remove all sample listings</ConfirmButton>
        </form>
      </Card>

      <Card title="Business contact information" intro="Shown in the footer and on the Contact page. Leave blank to hide.">
        <ActionForm action={saveSettingsAction}>
          <input type="hidden" name="section" value="contact" />
          <div className="grid gap-3 sm:grid-cols-2">
            <In name="phone" label="Phone" v={s.contact.phone} ph="+254 7XX XXX XXX" />
            <In name="whatsapp" label="WhatsApp (digits, e.g. 2547XXXXXXXX)" v={s.contact.whatsapp} />
            <In name="email" label="Email" v={s.contact.email} />
            <In name="hours" label="Opening hours" v={s.contact.hours} ph="Mon–Fri, 8am–5pm" />
            <In name="address" label="Office address" v={s.contact.address} />
          </div>
          <p className="text-sm font-semibold">Social links</p>
          <div className="grid gap-3 sm:grid-cols-2">
            <In name="facebook" label="Facebook URL" v={s.social.facebook} />
            <In name="instagram" label="Instagram URL" v={s.social.instagram} />
            <In name="x" label="X URL" v={s.social.x} />
            <In name="linkedin" label="LinkedIn URL" v={s.social.linkedin} />
          </div>
        </ActionForm>
      </Card>

      <Card title="Homepage hero">
        <ActionForm action={saveSettingsAction}>
          <input type="hidden" name="section" value="home" />
          <div className="grid gap-3 sm:grid-cols-2">
            <In name="heroTitle" label="Headline" v={s.home.heroTitle} />
            <In name="heroAccent" label="Headline accent (italic, green)" v={s.home.heroAccent} />
          </div>
          <label className="text-sm">Supporting text<textarea name="heroSubtitle" rows={2} defaultValue={s.home.heroSubtitle} className="field mt-1" /></label>
          <In name="heroImage" label="Hero image URL (images.unsplash.com)" v={s.home.heroImage} />
        </ActionForm>
      </Card>

      <Card title="Modules & moderation" intro="Switch business features on as Zarifa grows.">
        <ActionForm action={saveSettingsAction}>
          <input type="hidden" name="section" value="modules" />
          <div className="grid gap-2 sm:grid-cols-2">
            {MODULES.map(([k, l]) => (
              <label key={k} className="flex items-center gap-2 rounded-xl border border-line bg-white px-3 py-2.5 text-sm">
                <input type="checkbox" name={k} defaultChecked={s.modules[k as keyof typeof s.modules]} className="accent-forest-700" /> {l}
              </label>
            ))}
          </div>
          <label className="flex items-center gap-2 rounded-xl border border-forest-700/30 bg-leaf-50 px-3 py-2.5 text-sm">
            <input type="checkbox" name="requireApproval" defaultChecked={s.moderation.requireApproval} className="accent-forest-700" />
            Require admin approval before new listings go live (recommended)
          </label>
        </ActionForm>
      </Card>

      <Card title="Divisions" intro="Business divisions shown on the homepage and /divisions. One service per line. Status: active, enquiries or coming-soon.">
        <ActionForm action={saveSettingsAction} submit="Save divisions">
          <input type="hidden" name="section" value="divisions" />
          <input type="hidden" name="count" value={s.divisions.length + 1} />
          {[...s.divisions, null].map((d, i) => (
            <fieldset key={i} className="grid gap-3 rounded-xl border border-line p-4">
              <legend className="px-1 text-sm font-semibold">{d ? d.name : "Add a new division"}</legend>
              <input type="hidden" name={`slug_${i}`} value={d?.slug ?? ""} />
              <div className="grid gap-3 sm:grid-cols-[1fr_180px]">
                <In name={`name_${i}`} label="Name" v={d?.name ?? ""} />
                <label className="text-sm">Status
                  <select name={`status_${i}`} defaultValue={d?.status ?? "coming-soon"} className="field mt-1">
                    <option value="active">Active</option><option value="enquiries">Taking enquiries</option><option value="coming-soon">Coming soon</option>
                  </select>
                </label>
              </div>
              <In name={`tagline_${i}`} label="Tagline" v={d?.tagline ?? ""} />
              <label className="text-sm">Summary<textarea name={`summary_${i}`} rows={2} defaultValue={d?.summary} className="field mt-1" /></label>
              <label className="text-sm">Services (one per line)<textarea name={`services_${i}`} rows={3} defaultValue={d?.services.join("\n")} className="field mt-1" /></label>
              <In name={`image_${i}`} label="Image URL (images.unsplash.com)" v={d?.image ?? ""} />
              {d && <label className="flex items-center gap-2 text-sm text-red-700"><input type="checkbox" name={`delete_${i}`} /> Delete this division</label>}
            </fieldset>
          ))}
        </ActionForm>
      </Card>

      <Card title="Testimonials" intro="Only add real, permitted quotes. One per line: quote | name | role. The homepage section is hidden while this is empty.">
        <ActionForm action={saveSettingsAction}>
          <input type="hidden" name="section" value="testimonials" />
          <textarea name="testimonials" rows={4} className="field font-mono text-sm" defaultValue={s.testimonials.map((t) => [t.quote, t.name, t.role].join(" | ")).join("\n")} aria-label="Testimonials" />
        </ActionForm>
      </Card>

      <Card title="Market updates, opportunities & insights" intro="Posts appear on /insights when the matching module is switched on.">
        <ActionForm action={saveSettingsAction} submit="Publish post">
          <input type="hidden" name="section" value="updates" />
          <div className="grid gap-3 sm:grid-cols-[1fr_200px]">
            <In name="title" label="Title" v="" />
            <label className="text-sm">Type<select name="kind" className="field mt-1"><option value="market">Market update</option><option value="opportunity">Opportunity</option><option value="insight">News & insight</option></select></label>
          </div>
          <label className="text-sm">Body<textarea name="body" rows={3} className="field mt-1" /></label>
        </ActionForm>
        {s.updates.length > 0 && (
          <ul className="mt-5 divide-y divide-line border-t border-line text-sm">
            {s.updates.map((u, i) => (
              <li key={i} className="flex items-center justify-between gap-3 py-2.5">
                <span><span className="font-medium">{u.title}</span> <span className="text-xs text-muted">· {u.kind} · {fmtDate(u.date)}</span></span>
                <form action={async (fd) => { "use server"; await saveSettingsAction({}, fd); }}>
                  <input type="hidden" name="section" value="updates" /><input type="hidden" name="remove" value={i} />
                  <ConfirmButton message="Delete this post?" className="btn-danger btn-sm">Delete</ConfirmButton>
                </form>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}

function Card({ title, intro, children }: { title: string; intro?: string; children: React.ReactNode }) {
  return (
    <section className="card p-5 sm:p-7">
      <h2 className="font-sans text-lg font-semibold">{title}</h2>
      {intro && <p className="mt-1 text-sm text-muted">{intro}</p>}
      <div className="mt-5">{children}</div>
    </section>
  );
}

function In({ name, label, v, ph }: { name: string; label: string; v: string; ph?: string }) {
  return (
    <label className="text-sm">
      {label}
      <input name={name} defaultValue={v} placeholder={ph} className="field mt-1" />
    </label>
  );
}
