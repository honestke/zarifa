import { describe, expect, it } from "vitest";
import { MAX_IMAGES, saveImages, sniff } from "@/lib/uploads";

const JPEG = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0, 0x10]);
const PNG = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0]);
const WEBP = Buffer.concat([Buffer.from("RIFF"), Buffer.alloc(4), Buffer.from("WEBPVP8 ")]);

describe("image type detection uses the file's bytes, not its name", () => {
  it("recognises JPEG, PNG and WebP", () => {
    expect(sniff(JPEG)).toBe("image/jpeg");
    expect(sniff(PNG)).toBe("image/png");
    expect(sniff(WEBP)).toBe("image/webp");
  });
  it("rejects HTML, SVG and executables", () => {
    expect(sniff(Buffer.from("<html><script>alert(1)</script>"))).toBeNull();
    expect(sniff(Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" onload="alert(1)"/>'))).toBeNull();
    expect(sniff(Buffer.from("MZ\x90\x00"))).toBeNull();
    expect(sniff(Buffer.alloc(0))).toBeNull();
  });
});

describe("saveImages refuses bad uploads before storing anything", () => {
  const file = (bytes: Buffer, name: string) => new File([new Uint8Array(bytes)], name);
  it("a script renamed to .jpg", async () => {
    await expect(saveImages([file(Buffer.from("<script>x</script>"), "photo.jpg")], "u1")).rejects.toThrow(/not a JPG, PNG or WebP/);
  });
  it("too many photos", async () => {
    await expect(saveImages(Array.from({ length: MAX_IMAGES + 1 }, (_, i) => file(JPEG, `${i}.jpg`)), "u1")).rejects.toThrow(/at most/);
  });
  it("a photo over 5 MB", async () => {
    await expect(saveImages([file(Buffer.concat([JPEG, Buffer.alloc(5 * 1024 * 1024)]), "big.jpg")], "u1")).rejects.toThrow(/larger than 5 MB/);
  });
  it("ignores empty file inputs", async () => {
    await expect(saveImages([file(Buffer.alloc(0), "")], "u1")).resolves.toEqual([]);
  });
});
