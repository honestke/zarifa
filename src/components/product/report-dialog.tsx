"use client";

import { useActionState, useState } from "react";
import { Flag } from "lucide-react";
import { reportListingAction } from "@/app/actions/listings";
import { initialState } from "@/app/actions/shared";
import { FormMessage, SubmitButton } from "../forms/ui";

const REASONS = ["Misleading or fake product", "Suspected fraud or scam", "Wrong price or category", "Offensive content", "Already sold", "Other"];

export function ReportListing({ listingId }: { listingId: string }) {
  const [open, setOpen] = useState(false);
  const [state, action] = useActionState(reportListingAction, initialState);
  return (
    <div>
      <button type="button" onClick={() => setOpen((o) => !o)} className="inline-flex items-center gap-1.5 text-sm text-muted underline-offset-4 hover:text-red-700 hover:underline" aria-expanded={open}>
        <Flag className="h-4 w-4" /> Report this listing
      </button>
      {open && (
        <div className="card mt-3 p-4">
          {state.ok ? (
            <FormMessage state={state} />
          ) : (
            <form action={action} className="grid gap-3">
              <input type="hidden" name="listingId" value={listingId} />
              <label className="field-label" htmlFor="rep-reason">What&apos;s wrong?</label>
              <select id="rep-reason" name="reason" className="field" required defaultValue="">
                <option value="" disabled>Choose a reason</option>
                {REASONS.map((r) => <option key={r}>{r}</option>)}
              </select>
              <textarea name="details" rows={3} className="field" placeholder="Details (optional)" maxLength={1000} aria-label="Details" />
              <FormMessage state={state} />
              <SubmitButton className="btn-danger" pending="Sending…">Submit report</SubmitButton>
            </form>
          )}
        </div>
      )}
    </div>
  );
}
