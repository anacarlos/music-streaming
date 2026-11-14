import { Link, useNavigate } from "@tanstack/react-router";
import { AudioLines, ChevronDown } from "lucide-react";
import type { ReactNode } from "react";
import { ThemeSwitch } from "@/components/ThemeSwitch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { RANGES, type Range } from "@/lib/music";

export function Section({ title, children, aside }: { title: string; children: ReactNode; aside?: ReactNode }) {
  return (
    <section className="music-section glass-panel mt-6 p-5 sm:p-8">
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
    <Select value={value} onValueChange={(v) => onChange(v as Range)}>
      <SelectTrigger aria-label="Time range" className="w-40 gap-2 border-border bg-card text-sm">
        <SelectValue placeholder="Time range" />
        <ChevronDown aria-hidden="true" className="size-4 shrink-0 text-muted-foreground" />
      </SelectTrigger>
      <SelectContent>
        {RANGES.map((r) => (
          <SelectItem key={r.value} value={r.value}>{r.label}</SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
export { useNavigate };
