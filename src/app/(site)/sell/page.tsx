import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Camera, CheckCircle2, MapPinned, MessageCircle, ShieldCheck, Tag } from "lucide-react";
import { getSessionUser } from "@/lib/auth";
import { IMAGES } from "@/lib/catalog";
import { becomeSellerAction } from "@/app/actions/auth";

export const metadata: Metadata = {
  title: "Sell on Zarifa",
  description: "List your farm produce, livestock, inputs or equipment on Zarifa for free and reach buyers across Kenya.",
};

export default async function SellPage(props: PageProps<"/sell">) {
  const user = await getSessionUser();
  const sp = await props.searchParams;
  const isSeller = user && user.profile.role !== "buyer";
  return (
    <>
      <section className="relative overflow-hidden bg-forest-900 text-white">
        <Image src={IMAGES.farmer} alt="" fill priority sizes="100vw" className="object-cover opacity-30" />
        <div className="absolute inset-0 bg-gradient-to-r from-forest-950 via-forest-950/80 to-transparent" />
        <div className="container-z relative py-20 sm:py-28">
          <p className="eyebrow !text-leaf-400 before:!bg-leaf-400">Sell on Zarifa</p>
          <h1 className="mt-4 max-w-2xl text-4xl leading-[1.05] text-white sm:text-6xl">
            Your harvest, <em className="text-leaf-400">seen by more buyers.</em>
          </h1>
          <p className="mt-5 max-w-xl text-lg text-white/75">
            Farmers, cooperatives, agro-dealers and equipment owners list for free. Buyers find you by product and location, then contact you directly.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            {isSeller ? (
              <Link href="/dashboard/listings/new" className="btn bg-white text-forest-800 hover:bg-leaf-50">Publish a product</Link>
            ) : user ? null : (
              <Link href="/register?role=seller" className="btn bg-white text-forest-800 hover:bg-leaf-50">Create a seller account</Link>
            )}
            {!user && <Link href="/login?next=/dashboard/listings/new" className="btn text-white ring-1 ring-white/30 hover:bg-white/10">I already have an account</Link>}
          </div>
          {user && !isSeller && (
            <form action={becomeSellerAction} className="mt-8 max-w-lg rounded-2xl bg-white/10 p-5 ring-1 ring-white/15">
              <p className="font-semibold">{sp.become ? "Switch your account to selling first." : "Start selling with your current account"}</p>
              <div className="mt-3 grid grid-cols-2 gap-2">
                {[["individual", "Individual farmer"], ["business", "Business / group"]].map(([v, l]) => (
                  <label key={v} className="flex cursor-pointer items-center gap-2 rounded-xl bg-white/10 px-3 py-2.5 text-sm has-[:checked]:bg-white has-[:checked]:text-forest-800">
                    <input type="radio" name="sellerType" value={v} defaultChecked={v === "individual"} className="accent-forest-700" /> {l}
                  </label>
                ))}
              </div>
              <input name="businessName" placeholder="Business name (if any)" className="field mt-3 !border-white/20 !bg-white/10 !text-white placeholder:!text-white/50" />
              <button className="btn mt-3 w-full bg-leaf-500 text-forest-950 hover:bg-leaf-400">Become a seller</button>
            </form>
          )}
        </div>
      </section>

      <section className="section">
        <div className="container-z">
          <p className="eyebrow">Publishing is simple</p>
          <h2 className="h-section mt-3">Four steps from your phone.</h2>
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {[
              [Camera, "Take clear photos", "Up to 6 photos. We shrink them automatically so they upload fast on mobile data."],
              [Tag, "Set price & quantity", "Price per kg, bag, crate, litre, piece, tonne and more, plus a minimum order."],
              [MapPinned, "Add your trading location", "County, sub-county and nearest market. Your home address is never shown."],
              [MessageCircle, "Answer buyers", "Enquiries arrive in your dashboard, by email, and on WhatsApp if you add a number."],
            ].map(([I, t, d], i) => {
              const Icon = I as typeof Camera;
              return (
                <div key={i} className="card p-6">
                  <span className="grid h-11 w-11 place-items-center rounded-xl bg-leaf-100 text-forest-700"><Icon className="h-5 w-5" /></span>
                  <p className="mt-4 text-sm font-semibold text-earth-600">Step {i + 1}</p>
                  <p className="mt-1 text-lg font-semibold">{t as string}</p>
                  <p className="mt-2 text-sm text-muted">{d as string}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="section bg-white">
        <div className="container-z grid gap-10 lg:grid-cols-2">
          <div>
            <p className="eyebrow">What you can sell</p>
            <h2 className="h-section mt-3">Produce, livestock, inputs, equipment and services.</h2>
            <ul className="mt-6 grid gap-3 sm:grid-cols-2">
              {["Fruits, vegetables & grains", "Dairy, poultry & eggs", "Livestock & fish", "Seeds & seedlings", "Fertilizers & animal feeds", "Machinery hire & equipment"].map((x) => (
                <li key={x} className="flex items-center gap-2 text-sm"><CheckCircle2 className="h-4 w-4 text-forest-700" /> {x}</li>
              ))}
            </ul>
          </div>
          <div className="rounded-[var(--radius-card)] bg-cream p-6 ring-1 ring-line sm:p-8">
            <ShieldCheck className="h-8 w-8 text-forest-700" />
            <p className="mt-4 text-xl font-semibold">Fair, moderated listings</p>
            <p className="mt-2 text-sm text-muted">
              New listings are reviewed before going live, and buyers can report misleading adverts. Verified sellers get a badge after Zarifa checks their details.
              Read the <Link href="/marketplace-rules" className="font-semibold text-forest-700 underline">marketplace rules</Link>.
            </p>
            <p className="mt-4 text-sm text-muted">Listing is free. Zarifa does not take ownership of your produce or handle payment — you agree price, payment and delivery with the buyer.</p>
          </div>
        </div>
      </section>
    </>
  );
}
