import Image from "next/image";

export function Avatar({ name, url, size = "h-12 w-12" }: { name: string; url: string | null; size?: string }) {
  if (url)
    return (
      <span className={`relative ${size} shrink-0 overflow-hidden rounded-full bg-sand`}>
        <Image src={url} alt="" fill sizes="64px" className="object-cover" />
      </span>
    );
  const initials = name.replace(/\(.*?\)/g, "").split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join("").toUpperCase();
  return <span className={`grid ${size} shrink-0 place-items-center rounded-full bg-forest-700 text-sm font-bold text-white`}>{initials}</span>;
}
