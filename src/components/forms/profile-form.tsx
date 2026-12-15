"use client";

import { useActionState } from "react";
import { updateProfileAction } from "@/app/actions/account";
import { initialState } from "@/app/actions/shared";
import type { Profile } from "@/lib/types";
import { Field, FormMessage, SubmitButton, keepValues } from "./ui";
import { ImagePicker } from "./image-picker";
import { LocationFields } from "./location-fields";

const local = (e164: string | null) => (e164 ? `0${e164.slice(3)}` : "");

export function ProfileForm({ profile }: { profile: Profile }) {
  const [state, action, isPending] = useActionState(updateProfileAction, initialState);
  const fe = state.fieldErrors ?? {};
  const seller = profile.role !== "buyer";
  return (
    <form action={action} onSubmit={keepValues(action)} className="grid gap-6" noValidate>
      {seller && (
        <ImagePicker single name="avatar" existing={profile.avatarUrl ? [profile.avatarUrl] : []} error={fe.avatar} label="Profile picture or business logo" />
      )}
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Your name" name="displayName" error={fe.displayName}>
          <input id="displayName" name="displayName" className="field" defaultValue={profile.displayName} required />
        </Field>
        {seller && (
          <Field label="Business name (optional)" name="businessName" error={fe.businessName} hint="Shown to buyers instead of your name.">
            <input id="businessName" name="businessName" className="field" defaultValue={profile.businessName ?? ""} />
          </Field>
        )}
        {seller && (
          <Field label="Seller type" name="sellerType">
            <select id="sellerType" name="sellerType" className="field" defaultValue={profile.sellerType ?? "individual"}>
              <option value="individual">Individual farmer</option>
              <option value="business">Business / group / cooperative</option>
            </select>
          </Field>
        )}
        <Field label="Phone (shown to buyers)" name="phone" error={fe.phone} hint={seller ? "Leave blank to receive enquiries only through Zarifa." : "Pre-fills your enquiries."}>
          <input id="phone" name="phone" type="tel" className="field" defaultValue={local(profile.phone)} placeholder="0712 345 678" />
        </Field>
        {seller && (
          <Field label="WhatsApp number" name="whatsapp" error={fe.whatsapp} hint="Enables the 'Enquire on WhatsApp' button on your products.">
            <input id="whatsapp" name="whatsapp" type="tel" className="field" defaultValue={local(profile.whatsapp)} placeholder="0712 345 678" />
          </Field>
        )}
      </div>
      {seller && (
        <Field label="About you / your business" name="bio" error={fe.bio}>
          <textarea id="bio" name="bio" rows={4} className="field" defaultValue={profile.bio ?? ""} maxLength={1000} placeholder="What you grow or supply, how long you've traded, delivery options…" />
        </Field>
      )}
      <div>
        <p className="field-label">Your location</p>
        <LocationFields county={profile.county ?? ""} subCounty={profile.subCounty ?? ""} town={profile.town ?? ""} errors={fe} />
        <p className="mt-2 text-xs text-muted">Used as the default for new listings. Use a trading town or market, not a home address.</p>
      </div>
      <FormMessage state={state} />
      <div><SubmitButton busy={isPending} pending="Saving…">Save profile</SubmitButton></div>
    </form>
  );
}
