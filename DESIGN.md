# Caret — Design System

The one source of truth for how Caret looks and feels. Every screen follows it.

> Renamed from "Code Hawk" to **Caret** (Dec 2026). No hawk imagery anywhere.

## Personality

Caret is a precise, calm, slightly editorial engineering tool. It reads like a well-made
terminal and a well-set technical journal at the same time. Think *a proofreader's margin notes
on your diff*: quiet surfaces, exact type, one warm accent that means "look here".

It is **not**: a purple-gradient AI startup page, glassmorphism, floating blobs, emoji-as-icons,
"✨ AI-powered" sparkles, three identical feature cards with an icon in a circle, or stock hero copy
like "Supercharge your workflow".

## Typography

- **Sans (UI + display):** IBM Plex Sans — weights 400, 500, 600. Loaded in `app/layout.tsx` via
  next/font as `--font-plex-sans`, exposed to Tailwind as `font-sans`.
- **Mono (code, numbers, labels, metadata):** IBM Plex Mono — weights 400, 500 (`--font-plex-mono`
  → `font-mono`).
- Headlines are set tight (`tracking-tight`, line-height ~1.05), weight 500–600, never 800+.
- Small uppercase mono labels (`text-[11px] uppercase tracking-[0.08em] font-mono text-muted-foreground`)
  are the signature for section eyebrows, table headers, and metadata. Use the `eyebrow` utility
  (defined in `app/globals.css`).
- Numbers in stats use mono with `tabular-nums`.

## Color (OKLCH)

Dark is the hero theme; light is fully supported. Neutrals are slightly warm, never pure black/white.

| Token | Light | Dark | Use |
| --- | --- | --- | --- |
| background | `oklch(0.985 0.003 85)` | `oklch(0.165 0.006 70)` | page |
| card | `oklch(1 0 0)` | `oklch(0.2 0.006 70)` | raised surfaces |
| foreground | `oklch(0.22 0.01 70)` | `oklch(0.93 0.008 85)` | text |
| muted-foreground | `oklch(0.5 0.01 70)` | `oklch(0.66 0.01 80)` | secondary text |
| border | `oklch(0.91 0.006 80)` | `oklch(0.28 0.006 70)` | hairlines |
| **primary (Caret amber)** | `oklch(0.555 0.145 55)` | `oklch(0.78 0.14 70)` | the single accent |
| primary-foreground | `oklch(0.99 0 0)` | `oklch(0.2 0.02 60)` | text on primary |

Light-mode amber is darker than first drafted so white text on a primary button passes AA (≈4.6:1).

Functional severity palette (reviews only, never decoration). Dark values below; light values
are darker versions of the same hues so text passes AA on the light background (see globals.css):
- critical `oklch(0.68 0.19 27)` · major `oklch(0.74 0.15 52)` · minor `oklch(0.84 0.13 95)` · nit `oklch(0.72 0.08 240)`
- success/added `oklch(0.74 0.14 150)` · removed `oklch(0.68 0.19 27)`

Tokens (all in `app/globals.css`, registered in `@theme inline`):
`--sev-critical`, `--sev-major`, `--sev-minor`, `--sev-nit`, `--success`, `--added`, `--removed`
→ classes `text-sev-critical`, `bg-sev-major/10`, `ring-sev-nit/25`, `bg-success/10`, `text-added`,
`bg-removed/10`, … Also `chart-1..5` (amber, neutral, green, blue, light neutral) and full
`sidebar-*` (incl. `sidebar-primary`).

Rule: amber appears at most in **one or two places per screen** (primary CTA, active nav item,
focus ring, the spot in the logo mark, a caret annotation). Everything else is neutral.

## Shape, depth, spacing

- Radius: `--radius: 0.5rem` (cards 8px, inputs/buttons 6px, pills full).
- Depth comes from **1px borders and surface steps**, not shadows. Allow one soft shadow only on
  popovers/dialogs.
- Spacing on a 4px grid; page gutters 24px (mobile 16px); content max width 1200px.
- Dense but breathable tables: 44px rows, mono metadata.

## Motion

- 150–320ms, `cubic-bezier(0.2, 0, 0, 1)` (`--ease-out-caret`, Tailwind `ease-caret`). Fade + 4–8px
  translate for entrances: use the `animate-land` utility (+ `[animation-delay:…]`).
- Respect `prefers-reduced-motion` per component: animate only inside
  `@media (prefers-reduced-motion: no-preference)` / `motion-safe:`. There is deliberately **no**
  global duration override; content must never be left hidden when motion is off.
- No bouncing, no infinite decorative animation. One deliberate hero moment on the landing page.

## Components & patterns

- Icons: lucide, 16px in UI (`size-4`), stroke 1.75. Never emoji in UI chrome.
- Empty states: a short sentence that says what to do next + one action. No illustrations of robots.
- Loading: skeletons shaped like the real content; never a centered spinner for a full page.
- Errors: inline, plain language, with a retry.
- Status pills: dot + mono label (`● completed`, `● pending`, `● failed`).
- Code and diffs: mono, line numbers, added/removed gutters with the success/removed colors at 10% bg.
- Focus states are always visible (2px amber ring with offset).
- Accessible contrast (WCAG AA) in both themes.

## Brand

- Name: **Caret**. Written "Caret" in sentences, "caret" (lowercase) in the wordmark.
- Meaning: the caret `^` is the proofreader's mark for "something belongs here", and the text
  cursor. Caret marks the exact spot in your diff that needs attention. Use it lightly in copy.
- Tagline: **"Reviews that point at the exact line."**
- **Mark:** a sharp, slightly asymmetric caret (apex left of centre, longer right leg) pointing up
  at a small amber square: the spot. Caret in `currentColor`, square in `var(--primary)`.
  Geometry lives in `CARET_PATHS` (24-unit grid) in `components/brand/logo.tsx` and is reused by
  `app/icon.svg` (dark rounded tile, works on light and dark tabs), `app/apple-icon.tsx`,
  and `app/opengraph-image.tsx`. Don't redraw it elsewhere.
- **Wordmark:** "caret", IBM Plex Sans Medium, tracking −0.045em.
- **Signature move:** compiler-style caret annotations. Amber `^^^` under the exact token, followed
  by a short note (`^^^ timing-unsafe comparison`). Used in the landing hero, the OG image and the
  404/error screens. Reuse it where pointing at a specific spot helps; never as decoration.

### Shared brand components

- `Logo({ className, showWordmark = true })`, `LogoMark({ className })` — `components/brand/logo.tsx`.
  `LogoMark` defaults to `size-6`; pass a size class.
- `ThemeToggle({ className })` — `components/brand/theme-toggle.tsx`. 36px icon button, CSS icon
  swap (no hydration flash), sr-only label.
- `StatusScreen` — `components/brand/status-screen.tsx` (404/error layout).
- `SeverityPill({ severity })` — `components/marketing/severity-pill.tsx` (dot + mono label).
- `DiffLine` — `components/marketing/diff-line.tsx` (unified diff row with gutters).

### Markdown reviews

`prose dark:prose-invert` is themed in `globals.css`: brand colours, h2 with hairline rule, mono
uppercase table headers, bordered code blocks, inline code chips, bordered `<details>`.

## Voice

Plain, specific, a little dry. "Connect a repository and open a pull request. Caret will
comment within a minute." Not "Unleash the power of AI".

## Landing page layout

Editorial "margin note" sections (`components/marketing/section.tsx`): a 3-column mono label
(`01 —— HOW IT WORKS`, sticky on desktop) beside 9 columns of content, hairline rules between
sections. No icon-card grids. Product UI (diffs, review comments) instead of illustration.

## Slop audit (Dec 2026)

Artifact: developer-tool landing + auth. Adjectives: precise, calm, editorial, dry, technical.
Checked: no gradients/glows/glass, no icon-tile feature cards, no Inter, single accent used ≤2×
per screen (primary CTA + annotation), borders not shadows, real product UI as hero, focus rings
visible, AA contrast in both themes, reduced motion respected, mobile table stacks into cards
(container query), 375/768/1280 checked.
