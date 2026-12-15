// Promote an existing account to admin.
//   npm run make-admin -- someone@example.com
// Local backend: edits .data/db.json. Supabase: needs SUPABASE_SERVICE_ROLE_KEY in .env.local.
import { readFileSync, writeFileSync, existsSync } from "node:fs";

const email = (process.argv[2] ?? "").toLowerCase();
if (!email) {
  console.error("Usage: npm run make-admin -- <email>");
  process.exit(1);
}
const env = Object.fromEntries(
  (existsSync(".env.local") ? readFileSync(".env.local", "utf8") : "")
    .split(/\r?\n/).filter((l) => l.includes("=") && !l.startsWith("#"))
    .map((l) => [l.slice(0, l.indexOf("=")).trim(), l.slice(l.indexOf("=") + 1).trim()]),
);
const url = process.env.NEXT_PUBLIC_SUPABASE_URL || env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY || env.SUPABASE_SERVICE_ROLE_KEY;

if (url && key) {
  const res = await fetch(`${url}/rest/v1/profiles?email=eq.${encodeURIComponent(email)}`, {
    method: "PATCH",
    headers: { apikey: key, Authorization: `Bearer ${key}`, "Content-Type": "application/json", Prefer: "return=representation" },
    body: JSON.stringify({ role: "admin" }),
  });
  const rows = await res.json();
  if (!res.ok || !rows.length) { console.error("No Supabase profile found for", email, rows); process.exit(1); }
  console.log(`${email} is now an admin (Supabase).`);
} else {
  const file = ".data/db.json";
  if (!existsSync(file)) { console.error("No local database yet — start the app and register first."); process.exit(1); }
  const db = JSON.parse(readFileSync(file, "utf8"));
  const p = db.profiles.find((x) => x.email === email);
  if (!p) { console.error("No local account found for", email); process.exit(1); }
  p.role = "admin";
  writeFileSync(file, JSON.stringify(db, null, 1));
  console.log(`${email} is now an admin (local).`);
}
