import { Link, useNavigate } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { RANGES, type Range } from "@/lib/music";

export function Section({ title, children, aside }: { title: string; children: ReactNode; aside?: ReactNode }) {
  return (
    <section className="py-8 border-t border-border">
      <div className="mb-4 flex flex-col items-start justify-between gap-4 sm:flex-row sm:flex-wrap sm:items-center">
        <h2 className="font-display text-2xl">{title}</h2>{aside}
      </div>
      {children}
    </section>
  );
}

export function Header() {
  return (
    <header className="sticky top-0 z-10 border-b border-border bg-background/90 backdrop-blur">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
        <Link to="/" search={{}} className="font-display text-xl">scrobble<span className="text-primary">.</span></Link>
        <span className="text-xs text-muted-foreground">your listening record</span>
      </div>
    </header>
  );
}

export function RangeFilter({ value, onChange }: { value: Range; onChange: (r: Range) => void }) {
  return (
    <div className="inline-grid grid-cols-4 rounded-full border border-border p-1 text-sm" role="tablist" aria-label="Time range">
      {RANGES.map((r) => (
        <Button variant="ghost" size="sm" key={r.value} role="tab" aria-selected={value === r.value} onClick={() => onChange(r.value)}
          className={`h-8 rounded-full px-2 text-xs sm:px-3 sm:text-sm transition-colors ${value === r.value ? "bg-foreground text-background" : "text-muted-foreground hover:text-foreground"}`}>
          {r.label}
        </Button>
      ))}
    </div>
  );
}
export { useNavigate };
