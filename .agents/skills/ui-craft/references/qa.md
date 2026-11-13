# QA checklist

Run before reporting a screen finished. Fix what fails, then re-check.

## Tokens

- `rg -n "text-white|bg-black|bg-\[#|text-\[#|border-\[#" src/components src/routes` returns nothing — raw colours bypass theming and break dark mode.
- New colours exist as tokens in `src/styles.css` (`:root`, `.dark`, and `@theme inline`) before any component used them.

## Type

- Only two font families are loaded, and both are declared as `--font-*` tokens.
- Fonts load via `<link>` in `head()` of `src/routes/__root.tsx`, never `@import` of a remote URL in `src/styles.css`.

## Layout

- Page content sits in one `mx-auto max-w-5xl px-4 pb-16` column.
- Every content block is a `Section` with a title; nothing is an undifferentiated block of text.
- Long titles use `min-w-0 truncate` and never push a value out of view.

## Mobile

- Base classes are the phone layout; `sm:`/`lg:` only widen it.
- Check at 375px wide: no horizontal scroll, no clipped numbers, no two-column chart cramming.

## States

- Each list has an empty state sentence.
- Unknown routes and failed lookups reach the 404 component; a failed load offers retry and go home.

## Accessibility

- Charts have an `aria-label` and per-datum `<title>`; images have real `alt` (or `alt=""` when decorative).
- Interactive controls are real `button`/`a` elements with visible focus, not `div`s with click handlers.
- Text contrast holds in both light and dark: `text-muted-foreground` on `bg-background` is the floor.
