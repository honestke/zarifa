"use client";

import { useState } from "react";
import { COUNTY_NAMES, findCounty } from "@/lib/kenya";

/** County → sub-county → town fields. Sub-county options follow the chosen county. */
export function LocationFields({
  county: c0 = "",
  subCounty: s0 = "",
  town = "",
  errors = {},
  required = false,
  onCountyChange,
  allLabel,
  compact = false,
  autoSubmit = false,
}: {
  county?: string;
  subCounty?: string;
  town?: string;
  errors?: Record<string, string>;
  required?: boolean;
  onCountyChange?: (county: string) => void;
  allLabel?: string;
  compact?: boolean;
  autoSubmit?: boolean;
}) {
  const [county, setCounty] = useState(c0);
  const [sub, setSub] = useState(s0);
  const subs = findCounty(county)?.subCounties ?? [];
  const submit = (e: React.ChangeEvent<HTMLElement>) => {
    if (autoSubmit) (e.target as HTMLSelectElement).form?.requestSubmit();
  };
  return (
    <div className={compact ? "grid gap-3" : "grid gap-4 sm:grid-cols-3"}>
      <div>
        <label htmlFor="county" className="field-label">County</label>
        <select
          id="county"
          name="county"
          className="field"
          required={required}
          value={county}
          onChange={(e) => {
            setCounty(e.target.value);
            setSub("");
            onCountyChange?.(e.target.value);
            submit(e);
          }}
        >
          <option value="">{allLabel ?? "Select county"}</option>
          {COUNTY_NAMES.map((n) => (
            <option key={n}>{n}</option>
          ))}
        </select>
        {errors.county && <p className="field-error">{errors.county}</p>}
      </div>
      <div>
        <label htmlFor="subCounty" className="field-label">Sub-county</label>
        <select
          id="subCounty"
          name="subCounty"
          className="field"
          required={required}
          disabled={!county}
          value={sub}
          onChange={(e) => {
            setSub(e.target.value);
            submit(e);
          }}
        >
          <option value="">{county ? (allLabel ? "All sub-counties" : "Select sub-county") : "Choose a county first"}</option>
          {subs.map((n) => (
            <option key={n}>{n}</option>
          ))}
        </select>
        {errors.subCounty && <p className="field-error">{errors.subCounty}</p>}
      </div>
      <div>
        <label htmlFor="town" className="field-label">Town or nearest market</label>
        <input id="town" name="town" className="field" defaultValue={town} required={required} placeholder="e.g. Ol Kalou" maxLength={80} />
        {errors.town && <p className="field-error">{errors.town}</p>}
      </div>
    </div>
  );
}
