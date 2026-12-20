import { describe, expect, it } from "vitest";
import { safeNext } from "@/lib/site";

describe("safeNext (open redirect protection)", () => {
  it.each(["/dashboard", "/products/maize?x=1", "/"])("keeps same-site path %s", (p) => {
    expect(safeNext(p, "/home")).toBe(p);
  });
  it.each([null, "", "https://evil.example", "//evil.example", "/\\evil.example", "javascript:alert(1)", "evil"])(
    "refuses %s",
    (p) => {
      expect(safeNext(p, "/home")).toBe("/home");
    },
  );
});
