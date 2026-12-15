import Image from "next/image";
import { IMAGES } from "@/lib/catalog";

export function AuthShell({ title, intro, children }: { title: string; intro: string; children: React.ReactNode }) {
  return (
    <div className="grid min-h-[calc(100dvh-72px)] lg:grid-cols-2">
      <div className="relative hidden lg:block">
        <Image src={IMAGES.heroAlt} alt="" fill sizes="50vw" className="object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-forest-950/85 to-forest-950/20" />
        <p className="absolute right-12 bottom-12 left-12 font-display text-4xl leading-tight text-white">
          Connecting agriculture. <em className="text-leaf-400">Creating opportunities.</em>
        </p>
      </div>
      <div className="flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md">
          <h1 className="text-4xl">{title}</h1>
          <p className="mt-2 text-muted">{intro}</p>
          <div className="mt-8">{children}</div>
        </div>
      </div>
    </div>
  );
}
