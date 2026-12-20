// Smoke test against a running server: node scripts/smoke.mjs [baseUrl]
const base = (process.argv[2] ?? process.env.BASE_URL ?? "http://localhost:3000").replace(/\/$/, "");
let failed = 0;
const check = (ok, what) => {
  console.log(`${ok ? "ok  " : "FAIL"} ${what}`);
  if (!ok) failed++;
};
const get = (path, init) => fetch(base + path, { redirect: "manual", ...init });

for (const path of ["/", "/marketplace", "/categories", "/near-me", "/about", "/contact", "/login", "/register", "/sell", "/robots.txt", "/sitemap.xml"]) {
  const r = await get(path);
  check(r.status === 200, `GET ${path} -> ${r.status}`);
}

const home = await get("/");
const h = (k) => home.headers.get(k) ?? "";
check(/frame-ancestors 'none'/.test(h("content-security-policy")), "CSP forbids framing");
check(/object-src 'none'/.test(h("content-security-policy")), "CSP blocks plugins");
check(h("x-content-type-options") === "nosniff", "nosniff");
check(h("x-frame-options") === "DENY", "X-Frame-Options DENY");
check(h("referrer-policy") === "strict-origin-when-cross-origin", "Referrer-Policy");
check(/geolocation=\(self\)/.test(h("permissions-policy")), "Permissions-Policy");
check(/max-age=\d+/.test(h("strict-transport-security")), "HSTS");
check(!home.headers.has("x-powered-by"), "no X-Powered-By");

// Pages with a loading state stream, so the redirect may arrive in the body
// (meta refresh + NEXT_REDIRECT digest) rather than as a 3xx status.
for (const path of ["/dashboard", "/admin", "/dashboard/listings/new"]) {
  const r = await get(path);
  const loc = r.headers.get("location") ?? "";
  const text = r.status === 200 ? await r.text() : "";
  const redirected =
    ([303, 307, 308].includes(r.status) && loc.includes("/login")) ||
    (/http-equiv="refresh" content="\d+;url=\/login/.test(text) && /NEXT_REDIRECT;replace;\/login/.test(text));
  check(redirected, `${path} sends signed-out visitors to /login`);
}

const api = await get("/api/listings?ids=" + Array(100).fill("x").join(","));
const body = await api.json();
check(api.status === 200 && Array.isArray(body.items), "listings API answers");

for (const bad of ["..%2F..%2F.env", "..%2Fsession-secret", "x.svg", "00000000-0000-0000-0000-000000000000.html"]) {
  const r = await get(`/api/uploads/${bad}`);
  check(r.status === 404, `upload path ${decodeURIComponent(bad)} refused (${r.status})`);
}

// Seller profiles travel with listings (cards, map, saved page); their emails must not.
const market = await (await get("/marketplace")).text();
const slugs = [...new Set([...market.matchAll(/href="\/products\/([a-z0-9-]+)"/g)].map((m) => m[1]))].slice(0, 10);
check(slugs.length > 0, `marketplace lists products (${slugs.length})`);
const withSellers = await (await get(`/api/listings?ids=${slugs.join(",")}`)).json();
check(withSellers.items.length > 0 && withSellers.items.every((l) => !l.seller?.email), "listing API returns sellers without emails");

const missing = await get("/products/does-not-exist");
const missingText = await missing.text();
check(missing.status === 404 || /<title>Product not found/.test(missingText), `unknown product shows not found (${missing.status})`);

if (failed) {
  console.error(`${failed} check(s) failed`);
  process.exit(1);
}
console.log("all smoke checks passed");
