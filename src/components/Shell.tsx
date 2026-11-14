import { Link, useNavigate } from "@tanstack/react-router";
import { AudioLines, Clock, Disc3, ListMusic, Sparkles, Tags, Users } from "lucide-react";
import type { ReactNode } from "react";
import { ThemeSwitch } from "@/components/ThemeSwitch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { RANGES, type Range } from "@/lib/music";

export function Section({ title, children, aside, id }: { title: string; children: ReactNode; aside?: ReactNode; id?: string }) {
  return (
    <section id={id} className="music-section glass-panel mt-6 scroll-mt-28 p-5 sm:p-8">
      <div className="mb-6 flex flex-col items-start justify-between gap-4 sm:flex-row sm:flex-wrap sm:items-center">
        <h2 className="font-display text-2xl font-bold sm:text-3xl">{title}</h2>{aside}
      </div>
      {children}
    </section>
  );
}

export function Header() {
  return (
    <header className="sticky top-0 z-10 mx-auto max-w-5xl px-4 pt-4">
      <div className="flex items-center justify-between rounded-lg border border-border bg-card/90 px-4 py-3 backdrop-blur">
        <Link to="/" search={{}} className="flex items-center gap-2 font-display text-xl font-bold"><AudioLines aria-hidden="true" className="size-5 text-primary" />scrobble<span className="text-primary">.</span></Link>
        <div className="flex items-center gap-4"><span className="hidden text-xs text-muted-foreground sm:block">o teu histórico musical</span><ThemeSwitch /></div>
      </div>
    </header>
  );
}

export function RangeFilter({ value, onChange }: { value: Range; onChange: (r: Range) => void }) {
  const label = RANGES.find((r) => r.value === value)?.label ?? "Período";
  return (
    <Select value={value} onValueChange={(v) => onChange(v as Range)}>
      <SelectTrigger aria-label="Período" className="w-40 gap-2 border-border bg-card text-sm">
        <span>{label}</span>
      </SelectTrigger>
      <SelectContent>
        {RANGES.map((r) => (
          <SelectItem key={r.value} value={r.value}>{r.label}</SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
const NAV_GROUPS: { title: string; items: { href: string; label: string; icon: typeof AudioLines }[] }[] = [
  {
    title: "Explorar",
    items: [
      { href: "#topo", label: "Painel", icon: Sparkles },
      { href: "#generos", label: "Géneros", icon: Tags },
      { href: "#atividade", label: "Atividade", icon: Clock },
    ],
  },
  {
    title: "As tuas listas",
    items: [
      { href: "#musicas", label: "Top 10 Músicas", icon: ListMusic },
      { href: "#albums", label: "Top 8 Álbuns", icon: Disc3 },
      { href: "#artistas", label: "Top 20 Artistas", icon: Users },
    ],
  },
];

export function SideNav() {
  return (
    <aside className="min-w-0 lg:sticky lg:top-24 lg:self-start">
      <nav aria-label="Secções da página" className="glass-panel p-4">
        {NAV_GROUPS.map((g) => (
          <div key={g.title} className="mb-4 last:mb-0">
            <p className="mb-1.5 px-2 text-[10px] uppercase tracking-widest text-muted-foreground">{g.title}</p>
            <ul className="flex flex-wrap gap-1 lg:flex-col">
              {g.items.map((i) => (
                <li key={i.href}>
                  <a href={i.href} className="flex items-center gap-2.5 rounded-md px-2 py-2 text-sm transition-colors hover:bg-secondary hover:text-primary">
                    <i.icon aria-hidden="true" className="size-4 shrink-0 text-primary" />
                    <span className="whitespace-nowrap">{i.label}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>
    </aside>
  );
}

export { useNavigate };
