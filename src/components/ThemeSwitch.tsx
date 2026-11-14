import { useEffect, useState } from "react";
import { Moon, Sun, Monitor } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DEFAULT_THEME, parseTheme, resolveTheme, type ThemePreference } from "@/lib/theme";

export function ThemeSwitch() {
  const [preference, setPreference] = useState<ThemePreference>(DEFAULT_THEME);
  const [systemDark, setSystemDark] = useState(false);

  useEffect(() => {
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    try { setPreference(parseTheme(localStorage.getItem("scrobble-theme") ?? DEFAULT_THEME)); } catch { /* Storage may be disabled. */ }
    setSystemDark(media.matches);
    const update = () => setSystemDark(media.matches);
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    const theme = resolveTheme(preference, systemDark);
    document.documentElement.classList.toggle("dark", theme === "dark");
    document.documentElement.style.colorScheme = theme;
  }, [preference, systemDark]);

  const choose = (next: ThemePreference) => {
    setPreference(next);
    try { localStorage.setItem("scrobble-theme", next); } catch { /* The switch still works without storage. */ }
  };
  const dark = resolveTheme(preference, systemDark) === "dark";
  return (
    <div className="flex items-center gap-1">
      <Button variant="ghost" size="icon" className="text-foreground" onClick={() => choose(dark ? "light" : "dark")} aria-label={dark ? "Mudar para o modo claro" : "Mudar para o modo escuro"} title={dark ? "Mudar para o modo claro" : "Mudar para o modo escuro"}>
        {dark ? <Sun /> : <Moon />}
      </Button>
      <Button variant="ghost" size="icon" onClick={() => choose("system")} aria-label="Usar o tema do dispositivo" aria-pressed={preference === "system"} title="Usar o tema do dispositivo" className={preference === "system" ? "bg-secondary text-secondary-foreground" : "text-muted-foreground"}>
        <Monitor />
      </Button>
    </div>
  );
}