# Tokens

Contents: palette starter · fonts · adding a semantic colour · number and date helpers

Tailwind v4 config lives in `src/styles.css` — there is no `tailwind.config.js`. Keep every `@import` at the top of that file, above `@theme`.

## Palette starter

Paper and ink with one warm accent. Copy into `:root`, then mirror legible values into `.dark`. All colours must be `oklch`.

```css
:root {
  --radius: 0.625rem;
  --background: oklch(0.985 0.006 85);
  --foreground: oklch(0.18 0.01 60);
  --card: oklch(1 0 0);
  --card-foreground: oklch(0.129 0.042 264.695);
  --popover: oklch(1 0 0);
  --popover-foreground: oklch(0.129 0.042 264.695);
  --primary: oklch(0.62 0.2 35);
  --primary-foreground: oklch(0.99 0 0);
  --secondary: oklch(0.968 0.007 247.896);
  --secondary-foreground: oklch(0.208 0.042 265.755);
  --muted: oklch(0.94 0.01 80);
  --muted-foreground: oklch(0.554 0.046 257.417);
  --accent: oklch(0.968 0.007 247.896);
  --accent-foreground: oklch(0.208 0.042 265.755);
  --destructive: oklch(0.577 0.245 27.325);
  --destructive-foreground: oklch(0.984 0.003 247.858);
  --border: oklch(0.9 0.01 80);
  --input: oklch(0.929 0.013 255.508);
  --ring: oklch(0.704 0.04 256.788);
  --chart-1: oklch(0.646 0.222 41.116);
  --chart-2: oklch(0.6 0.118 184.704);
  --chart-3: oklch(0.398 0.07 227.392);
  --chart-4: oklch(0.828 0.189 84.429);
  --chart-5: oklch(0.769 0.188 70.08);
}
```

Swap `--primary` for the project's accent and leave the neutrals alone — a calm palette is what lets one accent work.

## Fonts

Declare the pair in `@theme inline`, then load it from the root route's `head()`:

```css
@theme inline {
  --font-sans: "Work Sans", system-ui, sans-serif;
  --font-display: "Instrument Serif", Georgia, serif;
}
```

```tsx
// src/routes/__root.tsx -> head() -> links
{ rel: "preconnect", href: "https://fonts.googleapis.com" },
{ rel: "stylesheet", href: "https://fonts.googleapis.com/css2?family=Instrument+Serif&family=Work+Sans:wght@400;500;600&display=swap" },
```

Use `font-display` on headings and large numbers; the text face carries everything else. Avoid the default faces (Inter, Poppins) unless the user asks for them.

## Adding a semantic colour

1. Add `--<name>` to `:root` and a legible counterpart to `.dark`.
2. Register it in `@theme inline`: `--color-<name>: var(--<name>);` — that is what makes `bg-<name>` and `text-<name>` exist.
3. Use the utility, never the raw value.

## Number and date helpers

Keep one copy of these so formatting stays consistent across screens:

```ts
export const nf = (n: number) => new Intl.NumberFormat("en-GB").format(n);
export const fmtDate = (ts: number) =>
  new Date(ts).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
```
