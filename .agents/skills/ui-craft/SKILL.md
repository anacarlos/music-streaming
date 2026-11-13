---
name: ui-craft
description: Clean, minimal, mobile-first interface rules for building or restyling any screen, layout, card, chart or control. Use when creating or editing UI, or when the user says UI, design, styling, make it look better, clean, minimal, mobile-first, responsive, theme, colours or fonts.
---

# UI Craft

Build quiet interfaces: one accent colour, two typefaces, generous whitespace, content first. Every rule below exists so a screen reads at a glance on a phone before it reads well on a desktop.

## Non-negotiables

1. **Colour only from tokens.** Use `bg-background`, `text-foreground`, `text-muted-foreground`, `border-border`, `bg-primary`, `bg-card`. Never `text-white`, `bg-black`, `bg-[#...]` — those bypass theming and break dark mode. Need a new colour? Add it as a semantic token first (see `references/tokens.md`).
2. **Two typefaces, no more.** A display face for headings and big numbers, a text face for everything else. Declare both as `--font-sans` / `--font-display` in `@theme inline` and load them with a `<link>` in `head()` of `src/routes/__root.tsx` — never `@import` a remote URL in `src/styles.css`, the build resolves imports from the filesystem only.
3. **One accent, used sparingly.** The accent marks the thing that matters: the active filter, the peak hour, a favourite. If two accents compete, remove one.
4. **Hierarchy from type and space, not decoration.** No shadows by default, no gradients, no cards-inside-cards. One hairline border and a blank line of whitespace do more than a drop shadow.

## Layout

- One centred column: `mx-auto max-w-5xl px-4 pb-16`. Readable measure beats a full-bleed wall of text.
- Sticky translucent header: `sticky top-0 z-10 border-b border-border bg-background/90 backdrop-blur`.
- Each content block is a `<section>` with `py-8 border-t border-border`, an `h2`, and an optional right-aligned `aside` for a unit or timeframe note.
- Page title: `text-4xl sm:text-5xl` display face, with a `text-xs uppercase tracking-widest text-muted-foreground` eyebrow above it.
- Section title `font-display text-2xl`; body `text-sm`; labels `text-xs uppercase tracking-widest text-muted-foreground`.

## Mobile-first

Write the phone layout as the base classes, then widen with `sm:` and `lg:`. Never the reverse.

- Grids grow: `grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-5`.
- Paired panels: `grid gap-x-10 lg:grid-cols-2` — they stack below `lg`.
- Charts and side-by-side visuals: `grid items-center gap-8 sm:grid-cols-[260px_1fr]` so they stack on phones.
- Test at 375px wide before calling a screen done.

## Data presentation

- Numbers get `tabular-nums` so columns don't jitter; format through one locale helper; percentages to one decimal.
- Rows: `flex items-center gap-3`, text column gets `min-w-0 truncate`, the value or date gets `shrink-0`. Without `min-w-0` a long title pushes the number off-screen.
- Media: fixed shape (`aspect-square` or `h-14 w-14`), `object-cover`, `rounded`, `loading="lazy"`, real `alt` text (`alt=""` when decorative).
- Charts: `stroke="var(--primary)"`, `fill="var(--primary)"`, axes `stroke="var(--muted-foreground)"`, tooltip from `var(--popover)` and `var(--border)`. Give the chart an `aria-label` and each datum a `<title>` so the data survives without colour or hover.
- Progress: a `h-1.5 rounded-full bg-muted` track with a `bg-primary` fill at a percentage width.

## States

- Every list renders an empty state sentence ("No plays in this period."), not a blank box.
- Unknown routes render a real 404 component with a way back home; a failed load renders retry plus go home, not a stack trace.
- Loading and error paths are part of the design, not an afterthought.

## Motion

`transition-colors` on controls, `transition-transform group-hover:scale-105` on media. Nothing else — motion that explains nothing is noise.

## References

- Read `references/tokens.md` when starting a project, adding a colour, or picking fonts.
- Read `references/patterns.md` when writing page chrome, stat boxes, filters, ranked lists, card grids, empty/404 states, or charts.
- Read `references/qa.md` before reporting a screen finished.
