"use client";

import { useActionState } from "react";
import { subscribeAction } from "@/app/actions/account";
import { initialState } from "@/app/actions/shared";
import { Honeypot, SubmitButton } from "./ui";

export function NewsletterForm({ dark = false }: { dark?: boolean }) {
  const [state, action] = useActionState(subscribeAction, initialState);
  if (state.ok) return <p className={`mt-3 text-sm ${dark ? "text-leaf-400" : "text-forest-700"}`}>{state.message}</p>;
  return (
    <form action={action} className="relative mt-3">
      <Honeypot />
      <div className="flex gap-2">
        <label htmlFor={dark ? "nl-email-f" : "nl-email"} className="sr-only">Email address</label>
        <input
          id={dark ? "nl-email-f" : "nl-email"}
          name="email"
          type="email"
          required
          placeholder="you@example.com"
          className={`field min-w-0 flex-1 ${dark ? "!border-white/15 !bg-white/10 !text-white placeholder:!text-white/40" : ""}`}
        />
        <SubmitButton className={dark ? "btn bg-leaf-500 text-forest-950 hover:bg-leaf-400" : "btn-primary"}>Subscribe</SubmitButton>
      </div>
      {state.error && <p className="mt-2 text-sm text-red-400">{state.error}</p>}
    </form>
  );
}
