# juliorobles.com

Personal website of Julio Robles, vinyl DJ and music curator. Built with [Astro](https://astro.build)
and served as a static site on Cloudflare Pages.

## Development

Requires Node 22 (see `.nvmrc`).

```bash
npm install
npm run dev       # http://localhost:4321
npm run build     # static output in dist/
npm run preview   # serve dist/ locally
```

## Structure

- `src/pages/index.astro` — the whole page (markup, styles, scripts).
- `src/data/content.json` — texts in Spanish (`es`) and English (`en`), including the crossfader
  texts and service order (`fader`) and the About pop-ups (`about.ctas`).
- `src/data/config.json` — Instagram link, Web3Forms key, Vinyl Club logo, playlists, videos,
  venues, and the photo and accent colour of each crossfader mode.
- `public/img/` — photos, copied as-is to `dist/img/`.

## Deploy (Cloudflare Pages)

| Setting                | Value           |
| ---------------------- | --------------- |
| Framework preset       | Astro           |
| Build command          | `npm run build` |
| Build output directory | `dist`          |

Cloudflare reads the Node version from `.nvmrc`.
