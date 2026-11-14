import { Link, useNavigate } from "@tanstack/react-router";
import { AudioLines } from "lucide-react";
import type { ReactNode } from "react";
import { ThemeSwitch } from "@/components/ThemeSwitch";
import { Button } from "@/components/ui/button";
import { RANGES, type Range } from "@/lib/music";

export function Section({ title, children, aside }: { title: string; children: ReactNode; aside?: ReactNode }) {
  return (
    <section className="music-section py-10 sm:py-12 border-t border-border">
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
        <div className="flex items-center gap-4"><span className="hidden text-xs text-muted-foreground sm:block">your listening record</span><ThemeSwitch /></div>
      </div>
    </header>
  );
}

export function RangeFilter({ value, onChange }: { value: Range; onChange: (r: Range) => void }) {
  return (
    <div className="inline-grid grid-cols-4 rounded-lg border border-border bg-card p-1 text-sm" role="tablist" aria-label="Time range">
      {RANGES.map((r) => (
        <Button variant="ghost" size="sm" key={r.value} role="tab" aria-selected={value === r.value} onClick={() => onChange(r.value)}
          className={`h-8 rounded-md px-2 text-xs sm:px-3 sm:text-sm transition-colors ${value === r.value ? "bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground" : "text-muted-foreground hover:text-foreground"}`}>
          {r.label}
        </Button>
      ))}
    </div>
  );
}
export { useNavigate };
