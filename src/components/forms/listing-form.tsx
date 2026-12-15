"use client";

import dynamic from "next/dynamic";
import { useActionState, useState } from "react";
import { saveListingAction } from "@/app/actions/listings";
import { initialState } from "@/app/actions/shared";
import { UNITS } from "@/lib/catalog";
import { findCounty } from "@/lib/kenya";
import type { Category, Listing, Profile } from "@/lib/types";
import { Field, FormMessage, SubmitButton, keepValues } from "./ui";
import { ImagePicker } from "./image-picker";
import { LocationFields } from "./location-fields";

const PinPicker = dynamic(() => import("../map/pin-picker").then((m) => m.PinPicker), {
  ssr: false,
  loading: () => <div className="h-64 animate-pulse rounded-xl bg-sand" />,
});

export function ListingForm({ listing, categories, profile }: { listing?: Listing; categories: Category[]; profile: Profile }) {
  const [state, action, isPending] = useActionState(saveListingAction, initialState);
  const fe = state.fieldErrors ?? {};
  const startCounty = listing?.county ?? profile.county ?? "";
  const c0 = findCounty(startCounty);
  const [pin, setPin] = useState<{ lat: number; lng: number } | null>(listing ? { lat: listing.lat, lng: listing.lng } : c0 ? { lat: c0.lat, lng: c0.lng } : null);
  const [showMap, setShowMap] = useState(!!listing);
  const [unit, setUnit] = useState(listing?.unit ?? "kg");
  const customUnit = !UNITS.includes(unit);

  return (
    <form action={action} onSubmit={keepValues(action)} className="grid gap-8" noValidate>
      {listing && <input type="hidden" name="id" value={listing.id} />}
      {pin && (
        <>
          <input type="hidden" name="lat" value={pin.lat} />
          <input type="hidden" name="lng" value={pin.lng} />
        </>
      )}

      <Section n={1} title="Photos" intro="Clear photos sell faster. The first photo is the cover.">
        <ImagePicker existing={listing?.images} error={fe.images} />
      </Section>

      <Section n={2} title="Product details">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Product name" name="title" error={fe.title} className="sm:col-span-2">
            <input id="title" name="title" className="field" defaultValue={listing?.title} placeholder="e.g. Dry white maize" maxLength={120} required />
          </Field>
          <Field label="Category" name="categorySlug" error={fe.categorySlug}>
            <select id="categorySlug" name="categorySlug" className="field" defaultValue={listing?.categorySlug ?? ""} required>
              <option value="" disabled>Choose a category</option>
              {categories.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
            </select>
          </Field>
          <Field label="Availability" name="state">
            <select id="state" name="state" className="field" defaultValue={listing?.state ?? "available"}>
              <option value="available">Available</option>
              <option value="paused">Paused (hidden)</option>
              <option value="sold">Sold out</option>
            </select>
          </Field>
          <Field label="Description" name="description" error={fe.description} className="sm:col-span-2" hint="Variety, grade, condition, harvest date, packaging, delivery options…">
            <textarea id="description" name="description" rows={5} className="field" defaultValue={listing?.description} maxLength={4000} required />
          </Field>
        </div>
      </Section>

      <Section n={3} title="Price & quantity">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Field label="Price (KSh)" name="price" error={fe.price}>
            <input id="price" name="price" type="number" inputMode="decimal" min={0} step="any" className="field" defaultValue={listing?.price} placeholder="e.g. 3600" required />
          </Field>
          <Field label="Per unit" name="unit" error={fe.unit}>
            <select id="unit" className="field" value={customUnit ? "__other" : unit} onChange={(e) => setUnit(e.target.value === "__other" ? "" : e.target.value)}>
              {UNITS.map((u) => <option key={u}>{u}</option>)}
              <option value="__other">Other…</option>
            </select>
            {customUnit ? (
              <input name="unit" className="field mt-2" value={unit} onChange={(e) => setUnit(e.target.value)} placeholder="e.g. 20L jerrican" maxLength={40} aria-label="Custom unit" />
            ) : (
              <input type="hidden" name="unit" value={unit} />
            )}
          </Field>
          <Field label="Quantity available" name="quantity" error={fe.quantity}>
            <input id="quantity" name="quantity" type="number" inputMode="decimal" min={0} step="any" className="field" defaultValue={listing?.quantity} required />
          </Field>
          <Field label="Minimum order (optional)" name="minOrder" error={fe.minOrder}>
            <input id="minOrder" name="minOrder" type="number" inputMode="decimal" min={0} step="any" className="field" defaultValue={listing?.minOrder ?? undefined} />
          </Field>
        </div>
      </Section>

      <Section n={4} title="Trading location" intro="Where buyers collect or where you trade from. Don't enter your home address — the map shows only an approximate area (about 1 km).">
        <LocationFields
          required
          county={startCounty}
          subCounty={listing?.subCounty ?? profile.subCounty ?? ""}
          town={listing?.town ?? profile.town ?? ""}
          errors={fe}
          onCountyChange={(name) => {
            const c = findCounty(name);
            if (c) setPin({ lat: c.lat, lng: c.lng });
          }}
        />
        <Field label="Business or trading location (optional)" name="locationDetail" className="mt-4" hint="e.g. Ol Kalou market, stall 12 · Kitale NCPB depot · Shop near Total petrol station">
          <input id="locationDetail" name="locationDetail" className="field" defaultValue={listing?.locationDetail} maxLength={120} />
        </Field>
        <div className="mt-4">
          {showMap && pin ? (
            <>
              <PinPicker lat={pin.lat} lng={pin.lng} onChange={(lat, lng) => setPin({ lat, lng })} />
              <p className="mt-2 text-xs text-muted">Tap the map or drag the pin to your trading area. Stored rounded to about 1 km.</p>
            </>
          ) : (
            <button type="button" className="btn-light" onClick={() => setShowMap(true)} disabled={!pin}>
              {pin ? "Set pin on map (optional)" : "Choose a county to set a map pin"}
            </button>
          )}
        </div>
      </Section>

      <div className="sticky bottom-0 z-10 -mx-4 border-t border-line bg-cream/95 px-4 py-4 backdrop-blur sm:static sm:mx-0 sm:border-0 sm:bg-transparent sm:p-0">
        <FormMessage state={state} />
        <div className="mt-3 flex gap-3">
          <SubmitButton busy={isPending} className="btn-primary flex-1 sm:flex-none sm:!px-10" pending="Saving…">{listing ? "Save changes" : "Publish product"}</SubmitButton>
          <a href="/dashboard/listings" className="btn-light">Cancel</a>
        </div>
      </div>
    </form>
  );
}

function Section({ n, title, intro, children }: { n: number; title: string; intro?: string; children: React.ReactNode }) {
  return (
    <section className="card p-5 sm:p-7">
      <h2 className="flex items-center gap-3 font-sans text-lg font-semibold">
        <span className="grid h-7 w-7 place-items-center rounded-full bg-forest-700 text-xs font-bold text-white">{n}</span>
        {title}
      </h2>
      {intro && <p className="mt-1 text-sm text-muted">{intro}</p>}
      <div className="mt-5">{children}</div>
    </section>
  );
}
