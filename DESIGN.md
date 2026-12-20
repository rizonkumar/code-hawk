# Code Hawk — Design System

The one source of truth for how Code Hawk looks and feels. Every screen follows it.

## Personality

Code Hawk is a precise, calm, slightly editorial engineering tool. It reads like a well-made
terminal and a well-set technical journal at the same time. Think *field notes of a sharp-eyed
reviewer*: quiet surfaces, exact type, one warm accent that means "the hawk noticed something".

It is **not**: a purple-gradient AI startup page, glassmorphism, floating blobs, emoji-as-icons,
"✨ AI-powered" sparkles, three identical feature cards with an icon in a circle, or stock hero copy
like "Supercharge your workflow".

## Typography

- **Sans (UI + display):** IBM Plex Sans (`--font-sans`) — weights 400, 500, 600.
- **Mono (code, numbers, labels, metadata):** IBM Plex Mono (`--font-mono`) — weights 400, 500.
- Headlines are set tight (`tracking-tight`, line-height ~1.05), weight 500–600, never 800+.
- Small uppercase mono labels (`text-[11px] uppercase tracking-[0.08em] font-mono text-muted-foreground`)
  are the signature for section eyebrows, table headers, and metadata.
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
| **primary (Hawk amber)** | `oklch(0.66 0.15 62)` | `oklch(0.78 0.14 70)` | the single accent |
| primary-foreground | `oklch(0.99 0 0)` | `oklch(0.2 0.02 60)` | text on primary |

Functional severity palette (reviews only, never decoration):
- critical `oklch(0.63 0.2 27)` · major `oklch(0.7 0.16 50)` · minor `oklch(0.8 0.13 95)` · nit `oklch(0.68 0.08 240)`
- success/added `oklch(0.7 0.14 150)` · removed `oklch(0.63 0.2 27)`

Expose these as CSS variables (`--sev-critical`, `--sev-major`, `--sev-minor`, `--sev-nit`,
`--success`) and Tailwind theme colors (`text-sev-critical`, `bg-success/10`, …).

Rule: amber appears at most in **one or two places per screen** (primary CTA, active nav item,
focus ring, the hawk mark). Everything else is neutral.

## Shape, depth, spacing

- Radius: `--radius: 0.5rem` (cards 8px, inputs/buttons 6px, pills full).
- Depth comes from **1px borders and surface steps**, not shadows. Allow one soft shadow only on
  popovers/dialogs.
- Spacing on a 4px grid; page gutters 24px (mobile 16px); content max width 1200px.
- Dense but breathable tables: 44px rows, mono metadata.

## Motion

- 150–220ms, `cubic-bezier(0.2, 0, 0, 1)`. Fade + 4–8px translate for entrances.
- Respect `prefers-reduced-motion`.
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

- Name: **Code Hawk**. The mark is a geometric hawk head built from a few straight strokes and
  one sharp eye, which doubles as a cursor/caret. Works at 16px as a favicon, monochrome by default,
  with the eye in amber.
- Files: `components/brand/logo.tsx` (mark + wordmark React component), `app/icon.svg`,
  `app/apple-icon.png`, `app/opengraph-image.tsx`.

## Voice

Plain, specific, a little dry. "Connect a repository and open a pull request. Code Hawk will
comment within a minute." Not "Unleash the power of AI".
