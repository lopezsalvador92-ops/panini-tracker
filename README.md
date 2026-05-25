# Panini Tracker — FIFA World Cup 2026

A friendly personal tracker for the Panini sticker album. Mark what you have, what you have for swap, and share clean lists with other collectors in one tap.

## Quick start

```bash
npm install
npm run dev          # start the dev server
npm run build        # production build
npm run typecheck    # strict TS check
```

Open <http://localhost:3000>.

## How it works

- **State lives in your browser** (`localStorage` key `pn-collection-v1`). No signup, no database.
- **Sharing is via self-contained URLs**: the missing/swap lists are packed into the link itself (lz-string + bitmap), so recipients open `/share?d=...` and see a clean grouped list without needing any account. Round-trip-tested at ~230 chars for a realistic state.
- **Dataset is editable**: `src/data/groups.json` (49 sections: intro + 48 teams) drives `src/data/stickers.json`. Tweak `groups.json` and run `npm run generate:stickers` to regenerate.

## Routes

| Route | What it does |
|---|---|
| `/` | Dashboard — progress ring, swap inventory, per-team bars, "closest to completing" |
| `/album` | Full 980-sticker grid, tap-to-mark, long-press or `+` for swap |
| `/team/[slug]` | Single team's 20-tile grid |
| `/share?d=...` | Public read-only viewer (no app chrome) |

## Marking stickers

- **Tap** a tile → toggle have / missing
- **Long-press** (or the **+** button on a "have" tile) → add a duplicate to swap
- **−** button → remove one swap dupe
- **Add a pack** button → paste space- or comma-separated numbers, repeats automatically go to swap

## Sharing

From any page, click **Share lists**. You get three link options and three plain-text options (Missing / Swap / Combined). Plain text is WhatsApp-friendly.

## Stack

Next.js 15 (App Router) · TypeScript (strict) · Tailwind v3 · Radix UI primitives · sonner toasts · lz-string for URL encoding.
