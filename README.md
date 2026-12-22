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

## YouTube thumbnails

`design/thumbnail.html` is a 1280×720 template in the site's style. To add or change one, edit the
list at the top of `design/render-thumbnails.mjs` and run:

```bash
node design/render-thumbnails.mjs
```

It writes `design/thumbnails/<slug>.jpg` (1920×1080, upload these to YouTube) and
`public/img/sets/<slug>.jpg` (the video posters on the site). It uses the Microsoft Edge installed
on Windows; set `EDGE` to another Chromium path if needed.
