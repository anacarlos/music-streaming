import { Link, useNavigate } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { RANGES, type Range } from "@/lib/music";

export function Section({ title, children, aside }: { title: string; children: ReactNode; aside?: ReactNode }) {
  return (
    <section className="py-8 border-t border-border">
      <div className="mb-4 flex items-baseline justify-between gap-4">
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
    <div className="inline-flex rounded-full border border-border p-1 text-sm" role="tablist" aria-label="Time range">
      {RANGES.map((r) => (
        <button key={r.value} role="tab" aria-selected={value === r.value} onClick={() => onChange(r.value)}
          className={`rounded-full px-3 py-1 transition-colors ${value === r.value ? "bg-foreground text-background" : "text-muted-foreground hover:text-foreground"}`}>
          {r.label}
        </button>
      ))}
    </div>
  );
}
export { useNavigate };
