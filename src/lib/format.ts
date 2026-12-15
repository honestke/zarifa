export const ksh = (n: number) =>
  "KSh " + n.toLocaleString("en-KE", { maximumFractionDigits: n % 1 ? 2 : 0 });

export const qty = (n: number) => n.toLocaleString("en-KE", { maximumFractionDigits: 2 });

export function timeAgo(iso: string) {
  const s = (Date.now() - new Date(iso).getTime()) / 1000;
  if (s < 60) return "just now";
  const units: [number, string][] = [[60, "minute"], [3600, "hour"], [86400, "day"], [604800, "week"], [2629800, "month"], [31557600, "year"]];
  let i = 0;
  while (i < units.length - 1 && s >= units[i + 1][0]) i++;
  const n = Math.floor(s / units[i][0]);
  return `${n} ${units[i][1]}${n === 1 ? "" : "s"} ago`;
}

export const fmtDate = (iso: string) =>
  new Date(iso).toLocaleDateString("en-KE", { day: "numeric", month: "short", year: "numeric" });

/** Normalises Kenyan numbers to 2547XXXXXXXX / 2541XXXXXXXX; returns null if invalid. */
export function normaliseKePhone(raw: string | null | undefined): string | null {
  if (!raw) return null;
  let d = raw.replace(/[^\d]/g, "");
  if (d.startsWith("0")) d = "254" + d.slice(1);
  else if (d.length === 9 && /^[17]/.test(d)) d = "254" + d;
  return /^254[17]\d{8}$/.test(d) ? d : null;
}

export const displayPhone = (e164: string) => `+${e164.slice(0, 3)} ${e164.slice(3, 6)} ${e164.slice(6, 9)} ${e164.slice(9)}`;

export function whatsappLink(number: string, text: string) {
  return `https://wa.me/${number}?text=${encodeURIComponent(text)}`;
}

export function enquiryText(title: string, url?: string) {
  return `Hello, I found your product on Zarifa. I am interested in purchasing your ${title.toLowerCase()}. Is it still available?${url ? `\n${url}` : ""}`;
}

export const sellerName = (p: { businessName: string | null; displayName: string } | null | undefined) =>
  p ? p.businessName || p.displayName : "Seller";
