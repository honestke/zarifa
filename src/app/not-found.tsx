import Link from "next/link";
import { Logo } from "@/components/logo";

export default function NotFound() {
  return (
    <div className="grid min-h-dvh place-items-center px-4 text-center">
      <div>
        <div className="flex justify-center"><Logo /></div>
        <p className="mt-10 font-display text-7xl text-forest-700">404</p>
        <h1 className="mt-2 text-3xl">This page isn&apos;t here</h1>
        <p className="mt-2 text-muted">The product may have been sold or removed.</p>
        <div className="mt-6 flex justify-center gap-3">
          <Link href="/marketplace" className="btn-primary">Explore Marketplace</Link>
          <Link href="/" className="btn-light">Home</Link>
        </div>
      </div>
    </div>
  );
}
