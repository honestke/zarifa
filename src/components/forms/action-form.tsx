"use client";

import { useActionState } from "react";
import type { ActionState } from "@/app/actions/shared";
import { FormMessage, SubmitButton } from "./ui";

/** Generic form bound to a server action returning ActionState. */
export function ActionForm({
  action,
  children,
  submit = "Save",
  className = "grid gap-4",
}: {
  action: (s: ActionState, fd: FormData) => Promise<ActionState>;
  children: React.ReactNode;
  submit?: string;
  className?: string;
}) {
  const [state, formAction] = useActionState(action, {});
  return (
    <form action={formAction} className={className}>
      {children}
      <FormMessage state={state} />
      <div><SubmitButton pending="Saving…">{submit}</SubmitButton></div>
    </form>
  );
}
