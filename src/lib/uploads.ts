import "server-only";
import { promises as fs } from "fs";
import path from "path";
import { randomUUID } from "crypto";
import { BACKEND } from "./backend";
import { DATA_DIR } from "./db/local";

export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
export const MAX_IMAGES = 6;
const TYPES: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };
export const UPLOAD_DIR = path.join(DATA_DIR, "uploads");

/** Detects the real image type from magic bytes rather than trusting the client. */
export function sniff(buf: Buffer): string | null {
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return "image/jpeg";
  if (buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return "image/png";
  if (buf.subarray(0, 4).toString() === "RIFF" && buf.subarray(8, 12).toString() === "WEBP") return "image/webp";
  return null;
}

/** Saves uploaded images and returns their public URLs. Throws a user-facing message on invalid input. */
export async function saveImages(files: File[], userId: string): Promise<string[]> {
  const real = files.filter((f) => f && f.size > 0);
  if (real.length > MAX_IMAGES) throw new Error(`Upload at most ${MAX_IMAGES} photos.`);
  const urls: string[] = [];
  for (const f of real) {
    if (f.size > MAX_IMAGE_BYTES) throw new Error(`"${f.name}" is larger than 5 MB.`);
    const buf = Buffer.from(await f.arrayBuffer());
    const type = sniff(buf);
    if (!type) throw new Error(`"${f.name}" is not a JPG, PNG or WebP image.`);
    const name = `${randomUUID()}.${TYPES[type]}`;
    if (BACKEND === "local") {
      await fs.mkdir(UPLOAD_DIR, { recursive: true });
      await fs.writeFile(path.join(UPLOAD_DIR, name), buf);
      urls.push(`/api/uploads/${name}`);
    } else {
      const { createSupabaseServer } = await import("./supabase/server");
      const sb = await createSupabaseServer();
      const key = `${userId}/${name}`;
      const { error } = await sb.storage.from("listing-images").upload(key, buf, { contentType: type });
      if (error) throw new Error("Could not upload image: " + error.message);
      urls.push(sb.storage.from("listing-images").getPublicUrl(key).data.publicUrl);
    }
  }
  return urls;
}
