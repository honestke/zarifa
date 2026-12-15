"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { loginAction, registerAction } from "@/app/actions/auth";
import { initialState } from "@/app/actions/shared";
import { Field, FormMessage, SubmitButton, keepValues } from "./ui";

export function LoginForm({ next }: { next?: string }) {
  const [state, action, isPending] = useActionState(loginAction, initialState);
  return (
    <form action={action} onSubmit={keepValues(action)} className="grid gap-4">
      {next && <input type="hidden" name="next" value={next} />}
      <Field label="Email" name="email"><input id="email" name="email" type="email" autoComplete="email" className="field" required /></Field>
      <Field label="Password" name="password"><input id="password" name="password" type="password" autoComplete="current-password" className="field" required /></Field>
      <FormMessage state={state} />
      <SubmitButton busy={isPending} pending="Logging in…">Log in</SubmitButton>
      <p className="text-center text-sm text-muted">
        New to Zarifa? <Link href={`/register${next ? `?next=${encodeURIComponent(next)}` : ""}`} className="font-semibold text-forest-700">Create an account</Link>
      </p>
    </form>
  );
}

export function RegisterForm({ role: r0 = "buyer", next }: { role?: "buyer" | "seller"; next?: string }) {
  const [state, action, isPending] = useActionState(registerAction, initialState);
  const [role, setRole] = useState(r0);
  const [type, setType] = useState<"individual" | "business">("individual");
  const fe = state.fieldErrors ?? {};
  if (state.ok) return <FormMessage state={state} />;
  return (
    <form action={action} onSubmit={keepValues(action)} className="grid gap-5" noValidate>
      {next && <input type="hidden" name="next" value={next} />}
      <fieldset>
        <legend className="field-label">I want to</legend>
        <div className="grid grid-cols-2 gap-2">
          {([["buyer", "Buy products", "Browse, save and enquire"], ["seller", "Sell products", "Publish and manage listings"]] as const).map(([v, t, d]) => (
            <label key={v} className="cursor-pointer rounded-xl border border-line bg-white p-3.5 has-[:checked]:border-forest-700 has-[:checked]:bg-leaf-50 has-[:checked]:ring-2 has-[:checked]:ring-forest-700/15">
              <input type="radio" name="role" value={v} checked={role === v} onChange={() => setRole(v)} className="sr-only" />
              <span className="block font-semibold">{t}</span>
              <span className="block text-xs text-muted">{d}</span>
            </label>
          ))}
        </div>
      </fieldset>
      {role === "seller" && (
        <fieldset>
          <legend className="field-label">Register as</legend>
          <div className="grid grid-cols-2 gap-2">
            {([["individual", "Individual farmer"], ["business", "Business / group"]] as const).map(([v, t]) => (
              <label key={v} className="flex cursor-pointer items-center gap-2 rounded-xl border border-line bg-white px-3.5 py-3 text-sm has-[:checked]:border-forest-700 has-[:checked]:bg-leaf-50">
                <input type="radio" name="sellerType" value={v} checked={type === v} onChange={() => setType(v)} className="accent-forest-700" /> {t}
              </label>
            ))}
          </div>
          {fe.sellerType && <p className="field-error">{fe.sellerType}</p>}
        </fieldset>
      )}
      <Field label={role === "seller" && type === "business" ? "Contact person's name" : "Full name"} name="displayName" error={fe.displayName}>
        <input id="displayName" name="displayName" autoComplete="name" className="field" required />
      </Field>
      {role === "seller" && type === "business" && (
        <Field label="Business name" name="businessName" error={fe.businessName}>
          <input id="businessName" name="businessName" autoComplete="organization" className="field" required />
        </Field>
      )}
      <Field label="Email" name="email" error={fe.email}><input id="email" name="email" type="email" autoComplete="email" className="field" required /></Field>
      <Field label="Password" name="password" error={fe.password} hint="At least 8 characters.">
        <input id="password" name="password" type="password" autoComplete="new-password" minLength={8} className="field" required />
      </Field>
      <label className="flex items-start gap-2 text-sm text-muted">
        <input type="checkbox" name="terms" className="mt-1 accent-forest-700" />
        <span>I agree to the <Link href="/marketplace-rules" target="_blank" className="font-semibold text-forest-700 underline">marketplace rules</Link>.</span>
      </label>
      {fe.terms && <p className="field-error -mt-3">{fe.terms}</p>}
      <FormMessage state={state} />
      <SubmitButton busy={isPending} pending="Creating account…">Create account</SubmitButton>
      <p className="text-center text-sm text-muted">Already registered? <Link href="/login" className="font-semibold text-forest-700">Log in</Link></p>
    </form>
  );
}
