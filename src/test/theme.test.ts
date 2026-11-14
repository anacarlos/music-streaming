import { describe, expect, it } from "vitest";
import { parseTheme, resolveTheme } from "@/lib/theme";

describe("Appearance preference", () => {
  it("follows the device by default", () => {
    expect(parseTheme(null)).toBe("system");
    expect(resolveTheme("system", true)).toBe("dark");
    expect(resolveTheme("system", false)).toBe("light");
  });
  it("keeps manual choices independent of the device", () => {
    expect(resolveTheme("light", true)).toBe("light");
    expect(resolveTheme("dark", false)).toBe("dark");
    expect(parseTheme("dark")).toBe("dark");
  });
});