"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { ImagePlus, Loader2, X } from "lucide-react";

const MAX = 6;
const MAX_EDGE = 1600;

/** Downscale to ≤1600px JPEG in the browser so uploads are quick on mobile data. */
async function shrink(file: File): Promise<File> {
  if (!/^image\/(jpeg|png|webp)$/.test(file.type)) return file;
  try {
    const bmp = await createImageBitmap(file);
    const scale = Math.min(1, MAX_EDGE / Math.max(bmp.width, bmp.height));
    if (scale === 1 && file.size < 900_000) return file;
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bmp.width * scale);
    canvas.height = Math.round(bmp.height * scale);
    canvas.getContext("2d")!.drawImage(bmp, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/jpeg", 0.82));
    return blob ? new File([blob], file.name.replace(/\.\w+$/, "") + ".jpg", { type: "image/jpeg" }) : file;
  } catch {
    return file;
  }
}

export function ImagePicker({ existing = [], error, name = "images", single = false, label }: { existing?: string[]; error?: string; name?: string; single?: boolean; label?: string }) {
  const [kept, setKept] = useState(existing);
  const [files, setFiles] = useState<{ file: File; url: string }[]>([]);
  const [busy, setBusy] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const max = single ? 1 : MAX;

  // Mirror chosen files into the real file input so they submit with the form.
  useEffect(() => {
    if (!input.current) return;
    const dt = new DataTransfer();
    files.forEach((f) => dt.items.add(f.file));
    input.current.files = dt.files;
  }, [files]);

  async function add(list: FileList | null) {
    if (!list?.length) return;
    setBusy(true);
    const room = single ? 1 : max - kept.length - files.length;
    const chosen = await Promise.all(Array.from(list).slice(0, Math.max(0, room)).map(shrink));
    const next = chosen.map((file) => ({ file, url: URL.createObjectURL(file) }));
    setFiles((f) => (single ? next : [...f, ...next]));
    if (single) setKept([]);
    setBusy(false);
  }

  const total = kept.length + files.length;
  return (
    <div>
      {label && <p className="field-label">{label}</p>}
      {!single && kept.map((u) => <input key={u} type="hidden" name="keepImages" value={u} />)}
      <input ref={input} type="file" name={name} multiple={!single} accept="image/jpeg,image/png,image/webp" className="sr-only" tabIndex={-1} aria-hidden />
      <div className={`grid gap-3 ${single ? "grid-cols-[96px_1fr] items-center" : "grid-cols-3 sm:grid-cols-4 lg:grid-cols-6"}`}>
        {kept.map((u, i) => (
          <Thumb key={u} src={u} label={!single && i === 0 ? "Cover" : undefined} onRemove={() => setKept((k) => k.filter((x) => x !== u))} />
        ))}
        {files.map((f, i) => (
          <Thumb key={f.url} src={f.url} local label={!single && kept.length === 0 && i === 0 ? "Cover" : undefined} onRemove={() => setFiles((x) => x.filter((y) => y !== f))} />
        ))}
        {(total < max || single) && (
          <label className="grid aspect-square cursor-pointer place-items-center rounded-xl border-2 border-dashed border-line bg-white text-center text-xs text-muted transition hover:border-forest-700 hover:text-forest-700">
            <input type="file" multiple={!single} accept="image/jpeg,image/png,image/webp" capture={undefined} className="sr-only" onChange={(e) => { add(e.target.files); e.target.value = ""; }} />
            {busy ? <Loader2 className="h-6 w-6 animate-spin" /> : <span className="grid place-items-center gap-1"><ImagePlus className="h-6 w-6" />{single ? "Choose photo" : "Add photos"}</span>}
          </label>
        )}
      </div>
      {!single && <p className="mt-2 text-xs text-muted">{total}/{max} photos · JPG, PNG or WebP · resized automatically for fast uploads.</p>}
      {error && <p className="field-error">{error}</p>}
    </div>
  );
}

function Thumb({ src, onRemove, label, local }: { src: string; onRemove: () => void; label?: string; local?: boolean }) {
  return (
    <div className="relative aspect-square overflow-hidden rounded-xl bg-sand ring-1 ring-line">
      {local ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt="" className="h-full w-full object-cover" />
      ) : (
        <Image src={src} alt="" fill sizes="120px" className="object-cover" />
      )}
      {label && <span className="absolute bottom-1 left-1 rounded-full bg-forest-700 px-2 py-0.5 text-[10px] font-semibold text-white">{label}</span>}
      <button type="button" onClick={onRemove} aria-label="Remove photo" className="absolute top-1 right-1 grid h-7 w-7 place-items-center rounded-full bg-white/95 shadow">
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}
