"use client";

import { useActionState } from "react";
import { sendEnquiryAction } from "@/app/actions/enquiries";
import { initialState } from "@/app/actions/shared";
import { Field, FormMessage, Honeypot, SubmitButton, keepValues } from "../forms/ui";

export function EnquiryForm({
  listingId,
  kind = "listing",
  defaultMessage = "",
  defaults = {},
  showQuantity = true,
  submitLabel = "Send enquiry",
}: {
  listingId?: string;
  kind?: string;
  defaultMessage?: string;
  defaults?: { name?: string; phone?: string; email?: string };
  showQuantity?: boolean;
  submitLabel?: string;
}) {
  const [state, action, isPending] = useActionState(sendEnquiryAction, initialState);
  const fe = state.fieldErrors ?? {};
  if (state.ok) return <FormMessage state={state} />;
  return (
    <form action={action} onSubmit={keepValues(action)} className="relative grid gap-4" noValidate>
      <Honeypot />
      <input type="hidden" name="kind" value={kind} />
      {listingId && <input type="hidden" name="listingId" value={listingId} />}
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Your name" name="enq-name" error={fe.name}>
          <input id="enq-name" name="name" className="field" autoComplete="name" defaultValue={defaults.name} required />
        </Field>
        <Field label="Phone number" name="enq-phone" error={fe.phone}>
          <input id="enq-phone" name="phone" className="field" type="tel" inputMode="tel" autoComplete="tel" placeholder="0712 345 678" defaultValue={defaults.phone} required />
        </Field>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Email (optional)" name="enq-email" error={fe.email}>
          <input id="enq-email" name="email" className="field" type="email" autoComplete="email" defaultValue={defaults.email} />
        </Field>
        {showQuantity && (
          <Field label="Quantity needed (optional)" name="enq-qty" error={fe.quantity}>
            <input id="enq-qty" name="quantity" className="field" placeholder="e.g. 20 bags" />
          </Field>
        )}
      </div>
      <Field label="Message" name="enq-msg" error={fe.message}>
        <textarea id="enq-msg" name="message" rows={4} className="field" defaultValue={defaultMessage} required />
      </Field>
      <FormMessage state={state} />
      <SubmitButton busy={isPending} pending="Sending…">{submitLabel}</SubmitButton>
    </form>
  );
}
