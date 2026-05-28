# AGENTS.md — Crate

## Project context

**Crate** is a premium Discogs viewer — a visually-first React web app that provides a beautiful, modern UI for browsing your Discogs vinyl collection, wantlist, and the broader Discogs database.

The #1 priority is **visual quality**. The data comes second.

## Stack

- React 18 + TypeScript + Vite
- Tailwind CSS v4 (via `@tailwindcss/vite`)
- `lucide-react` for icons
- `react-router-dom` v6 for routing
- `framer-motion` available for advanced animations
- No auth backend — credentials stored in `localStorage` only

## Architecture

```
src/
├── components/
│   ├── AlbumCard.tsx      — artwork-dominant card with hover animations
│   ├── NavBar.tsx         — fixed top nav with tab pills
│   ├── RecordSpinner.tsx  — vinyl-styled loading spinner
│   └── SettingsModal.tsx  — credential entry (username + token)
├── contexts/
│   └── CredentialsContext.tsx — manages Discogs token + username
├── lib/
│   ├── discogs.ts         — Discogs REST API client
│   └── types.ts           — shared TypeScript types
└── pages/
    ├── Collection.tsx     — main collection grid with infinite scroll
    ├── Wantlist.tsx       — wantlist grid
    ├── Search.tsx         — Discogs database search
    └── Release.tsx        — individual release detail with hero art
```

## Design system (index.css)

All tokens are CSS custom properties in `:root`:

| Token | Value | Use |
|---|---|---|
| `--bg-base` | `#0a0a0a` | Page background |
| `--bg-surface` | `#141414` | Cards |
| `--bg-elevated` | `#1c1c1c` | Inputs, badges |
| `--accent` | `#eab308` | CTA, highlights |
| `--text-primary` | `#f0ede8` | Body text |
| `--text-secondary` | `#8a8580` | Captions |
| `--text-muted` | `#4a4744` | Placeholders |

Typography: IBM Plex Sans (body) + IBM Plex Mono (code, labels, monospace)

## Discogs API

- Base URL: `https://api.discogs.com`
- Auth: `Authorization: Discogs token=TOKEN` header (optional)
- Rate limit: 60 req/min unauthenticated, 240 req/min authenticated
- No API keys committed — credentials only in localStorage

## Rules

- Visual quality comes first — don't ship anything that looks bland
- Never commit credentials or .env files
- Keep the Discogs API client in `src/lib/discogs.ts` — don't scatter fetch calls
- Album art should always dominate the cards — don't shrink it for text
- Use stagger animations on grid loads (`.stagger-1` through `.stagger-6` CSS classes)

## Dev

```bash
cd /Users/chazstephens/Developer/crate
npm run dev
```
