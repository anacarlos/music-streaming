export type ThemePreference = "system" | "light" | "dark";
export const DEFAULT_THEME: ThemePreference = "dark";

export function resolveTheme(preference: ThemePreference, systemDark: boolean) {
  return preference === "system" ? (systemDark ? "dark" : "light") : preference;
}

export function parseTheme(value: string | null): ThemePreference {
  return value === "dark" || value === "light" ? value : "system";
}