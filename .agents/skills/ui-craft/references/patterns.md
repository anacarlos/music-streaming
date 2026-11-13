# Patterns

Contents: page shell · section · stat box · filter pills · ranked list · card grid · media row · progress bar · empty and 404 · chart theming

All colour comes from tokens; nothing here hardcodes a hex value.

## Page shell

```tsx
<div className="min-h-screen">
  <Header />
  <main className="mx-auto max-w-5xl px-4 pb-16">
    <div className="flex flex-col gap-4 py-8 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <p className="text-xs uppercase tracking-widest text-muted-foreground">Overview</p>
        <h1 className="font-display text-4xl sm:text-5xl">Your listening</h1>
      </div>
      <RangeFilter value={range} onChange={(r) => navigate({ search: { range: r } })} />
    </div>
    {/* sections */}
  </main>
</div>
```

```tsx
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
```

## Section

```tsx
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
```

## Stat box

```tsx
export function Stat({ label, value, small }: { label: string; value: string; small?: boolean }) {
  return (
    <div className="rounded-xl border border-border p-4">
      <p className="text-xs uppercase tracking-widest text-muted-foreground">{label}</p>
      <p className={small ? "mt-1 text-sm" : "font-display text-3xl sm:text-4xl"}>{value}</p>
    </div>
  );
}
```

Lay them out `grid grid-cols-2 gap-3 sm:grid-cols-3`.

## Filter pills

```tsx
<div className="inline-flex rounded-full border border-border p-1 text-sm" role="tablist" aria-label="Time range">
  {RANGES.map((r) => (
    <button key={r.value} role="tab" aria-selected={value === r.value} onClick={() => onChange(r.value)}
      className={`rounded-full px-3 py-1 transition-colors ${value === r.value ? "bg-foreground text-background" : "text-muted-foreground hover:text-foreground"}`}>
      {r.label}
    </button>
  ))}
</div>
```

## Ranked list

```tsx
<ol className="space-y-2">
  {items.map(([k, n], i) => (
    <li key={k} className="flex items-center gap-3">
      <span className="w-5 text-right text-sm text-muted-foreground">{i + 1}</span>
      <img src={thumb} alt="" loading="lazy" className="h-10 w-10 rounded object-cover" />
      <div className="min-w-0 flex-1">
        <p className="truncate">{title}</p>
        <p className="text-sm text-muted-foreground">{subtitle}</p>
      </div>
      <span className="text-sm tabular-nums">{nf(n)}</span>
    </li>
  ))}
</ol>
```

## Card grid

```tsx
<div className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-5">
  {items.map(([id, n], i) => (
    <Link key={id} to="/artist/$slug" params={{ slug: id }} search={{ range }} className="group">
      <div className="relative aspect-square overflow-hidden rounded-lg bg-muted">
        <img src={photo} alt={name} loading="lazy" className="h-full w-full object-cover transition-transform group-hover:scale-105" />
        <span className="absolute left-2 top-2 rounded-full bg-background/90 px-2 text-xs">{i + 1}</span>
      </div>
      <p className="mt-2 truncate font-medium">{name}</p>
      <p className="text-sm text-muted-foreground">{nf(n)} scrobbles</p>
    </Link>
  ))}
</div>
```

## Media row

```tsx
<div className="flex items-center gap-3">
  <img src={cover} alt={album} loading="lazy" className="h-14 w-14 shrink-0 rounded object-cover" />
  <div className="min-w-0">
    <p className="truncate text-sm font-medium">{album}</p>
    <p className="truncate text-xs text-muted-foreground">{artist}</p>
    <p className="text-xs">played {nf(n)}×</p>
  </div>
</div>
```

## Progress bar

```tsx
<div className="h-1.5 rounded-full bg-muted">
  <div className="h-1.5 rounded-full bg-primary" style={{ width: `${(heard / total) * 100}%` }} />
</div>
```

## Empty and 404

```tsx
function Empty() { return <p className="text-sm text-muted-foreground">No plays in this period.</p>; }
```

```tsx
export function NotFoundPage() {
  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <div className="text-center">
        <p className="font-display text-8xl">4<span className="text-primary">0</span>4</p>
        <h1 className="mt-2 text-xl">This track skipped.</h1>
        <p className="mt-2 text-sm text-muted-foreground">The page you're looking for doesn't exist.</p>
        <Link to="/" search={{}} className="mt-6 inline-block rounded-full bg-foreground px-5 py-2 text-sm text-background">Back to dashboard</Link>
      </div>
    </div>
  );
}
```

Wire it up on the root route (`notFoundComponent`) and on any dynamic route whose lookup can miss (`notFound()` in the loader, `notFoundComponent` on the route).

## Chart theming

Feed the chart CSS variables so it follows the theme, and label it for screen readers:

```tsx
<AreaChart data={months} margin={{ left: -20, right: 8 }}>
  <XAxis dataKey="month" tickLine={false} axisLine={false} fontSize={11} stroke="var(--muted-foreground)" />
  <YAxis tickLine={false} axisLine={false} fontSize={11} stroke="var(--muted-foreground)" />
  <Tooltip contentStyle={{ background: "var(--popover)", border: "1px solid var(--border)", borderRadius: 8 }} />
  <Area type="monotone" dataKey="count" stroke="var(--primary)" fill="var(--primary)" fillOpacity={0.15} strokeWidth={2} />
</AreaChart>
```

For hand-rolled SVG, put the readable value in a `<title>` inside each shape and an `aria-label` on the `<svg>`, so the data is available without colour, hover, or sight.
