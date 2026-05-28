# Crate 🎵

A premium Discogs collection viewer — visually-first, beautifully designed, built for vinyl collectors.

**Live:** [chazstephens.com/crate](https://chazstephens.com/crate)

---

## Features

- **Collection** — artwork-dominant grid with infinite scroll
- **Wantlist** — your wishlist in the same rich grid view
- **Search** — browse the full Discogs database
- **Release detail** — full tracklist, credits, community stats, blurred hero art
- **Artist deep-dive** — full discography, bio, clickable from any card
- **Stats dashboard** — genre donut chart, decade bars, top labels/artists, format breakdown
- **Collection value** — progressive Discogs marketplace pricing with running total
- **Shelf view** — spine-on side-view of your records, hover to expand
- **Random picker** — slot-machine style "what should I play tonight?" picker
- **Advanced filtering** — by format, decade, genre, or search within loaded records
- **Dark / Light mode** — toggle + persisted preference
- **Custom accent color** — 10 presets + full custom color picker, persisted per device

---

## Setup

1. Visit the app and click **Settings** (gear icon)
2. Enter your **Discogs username** (required for collection / wantlist)
3. Optionally add a **Personal Access Token** from [discogs.com/settings/developers](https://www.discogs.com/settings/developers) for higher rate limits and private data

All credentials are stored **locally in your browser only** — nothing is sent to any server.

---

## Stack

- React 18 + TypeScript
- Vite + Tailwind CSS v4
- `react-router-dom` v6
- `lucide-react` icons
- Discogs REST API (public, no backend)

---

## Local development

```bash
git clone https://github.com/chazstephens/crate.git
cd crate
npm install
npm run dev
```

Open [localhost:5173](http://localhost:5173).

---

## License

MIT — use it, fork it, make it yours.
