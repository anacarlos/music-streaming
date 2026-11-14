import { describe, expect, it } from "vitest";
import { DEFAULT_THEME, parseTheme, resolveTheme } from "@/lib/theme";

describe("Appearance preference", () => {
  it("opens in the reference's dark appearance", () => {
    expect(DEFAULT_THEME).toBe("dark");
    expect(resolveTheme(DEFAULT_THEME, false)).toBe("dark");
  });
  it("follows the device when selected", () => {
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