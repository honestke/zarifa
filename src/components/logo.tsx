import Link from "next/link";

/** Zarifa mark: a leaf whose midrib cuts a "Z". Works at favicon size. */
export function LogoMark({ className = "h-9 w-9" }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
      <rect width="40" height="40" rx="11" fill="#1f6b3a" />
      <path d="M11 29.5C11 18 18.5 10.5 30 10.5 30 22 22.5 29.5 11 29.5Z" fill="#79bf5f" />
      <path d="M14.5 14.5h10.5L14.5 26h11" fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function Logo({ light = false, sub = true }: { light?: boolean; sub?: boolean }) {
  return (
    <Link href="/" className="flex items-center gap-2.5" aria-label="Zarifa home">
      <LogoMark />
      <span className="leading-none">
        <span className={`block font-display text-[22px] font-semibold tracking-[0.08em] ${light ? "text-white" : "text-forest-900"}`}>
          ZARIFA
        </span>
        {sub && (
          <span className={`mt-0.5 block text-[9px] font-semibold uppercase tracking-[0.28em] ${light ? "text-leaf-400" : "text-forest-700"}`}>
            Agri · Trade · Growth
          </span>
        )}
      </span>
    </Link>
  );
}
