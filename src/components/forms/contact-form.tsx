"use client";

import { useActionState } from "react";
import { contactAction } from "@/app/actions/account";
import { initialState } from "@/app/actions/shared";
import { SUBJECTS } from "@/lib/contact-topics";
import { Field, FormMessage, Honeypot, SubmitButton, keepValues } from "./ui";

export function ContactForm({ subject = "General enquiry" }: { subject?: string }) {
  const [state, action, isPending] = useActionState(contactAction, initialState);
  const fe = state.fieldErrors ?? {};
  if (state.ok) return <FormMessage state={state} />;
  return (
    <form action={action} onSubmit={keepValues(action)} className="relative grid gap-4" noValidate>
      <Honeypot />
      <Field label="Your name" name="c-name" error={fe.name}><input id="c-name" name="name" className="field" autoComplete="name" required /></Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Email" name="c-email" error={fe.email}><input id="c-email" name="email" type="email" className="field" autoComplete="email" /></Field>
        <Field label="Phone" name="c-phone" error={fe.phone}><input id="c-phone" name="phone" type="tel" className="field" autoComplete="tel" placeholder="0712 345 678" /></Field>
      </div>
      <Field label="Subject" name="c-subject" error={fe.subject}>
        <select id="c-subject" name="subject" className="field" defaultValue={SUBJECTS.includes(subject) ? subject : "General enquiry"}>
          {SUBJECTS.map((s) => <option key={s}>{s}</option>)}
        </select>
      </Field>
      <Field label="Message" name="c-message" error={fe.message}><textarea id="c-message" name="message" rows={5} className="field" required /></Field>
      <FormMessage state={state} />
      <SubmitButton busy={isPending} pending="Sending…">Send message</SubmitButton>
    </form>
  );
}
