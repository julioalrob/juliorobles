// Renders the YouTube thumbnails from design/thumbnail.html with headless Edge.
//   node design/render-thumbnails.mjs
// Writes design/thumbnails/<slug>.jpg (1920×1080, for YouTube) and
// public/img/sets/<slug>.jpg (960×540, the video posters on the site).
import { spawn } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import sharp from 'sharp';

const THUMBS = [
  { slug: 'chill-piano-house', a: 'Chill Piano', b: 'House', sub: '@ Home', photo: 'foto5', ac: '#34503f' },
  { slug: 'coffee-session', a: 'Coffee', b: 'Session', sub: 'Vinyl session', photo: 'foto2', ac: '#6c703d' },
  { slug: 'tech-house', a: 'Tech', b: 'House', sub: 'Antes de salir de casa', photo: 'foto1', ac: '#2a2e2a' },
];

const EDGE = process.env.EDGE ?? 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const root = resolve(import.meta.dirname, '..');
const template = pathToFileURL(join(root, 'design/thumbnail.html')).href;
const profile = mkdtempSync(join(tmpdir(), 'thumbs-'));
const port = 9400 + Math.floor(Math.random() * 400);
const edge = spawn(EDGE, ['--headless=new', '--disable-gpu', '--hide-scrollbars', `--remote-debugging-port=${port}`,
  `--user-data-dir=${profile}`, '--allow-file-access-from-files', 'about:blank'], { stdio: 'ignore' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

try {
  let targets;
  for (let i = 0; i < 60 && !targets; i++) {
    try { targets = await (await fetch(`http://127.0.0.1:${port}/json`)).json(); } catch { await sleep(250); }
  }
  const ws = new WebSocket(targets.find((t) => t.type === 'page').webSocketDebuggerUrl);
  await new Promise((r) => ws.addEventListener('open', r));
  let id = 0;
  const pending = new Map();
  ws.addEventListener('message', (e) => { const m = JSON.parse(e.data); pending.get(m.id)?.(m); });
  const send = (method, params = {}) => new Promise((r) => { const i = ++id; pending.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });

  await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 720, deviceScaleFactor: 1.5, mobile: false });
  mkdirSync(join(root, 'design/thumbnails'), { recursive: true });
  mkdirSync(join(root, 'public/img/sets'), { recursive: true });

  for (const t of THUMBS) {
    const q = new URLSearchParams({ a: t.a, b: t.b, sub: t.sub, photo: t.photo, ac: t.ac });
    await send('Page.navigate', { url: `${template}?${q}` });
    await sleep(1200);
    await send('Runtime.evaluate', { expression: 'document.fonts.ready', awaitPromise: true });
    const shot = await send('Page.captureScreenshot', { format: 'png' });
    const png = Buffer.from(shot.result.data, 'base64');
    await sharp(png).jpeg({ quality: 90, mozjpeg: true }).toFile(join(root, 'design/thumbnails', `${t.slug}.jpg`));
    await sharp(png).resize(960, 540).jpeg({ quality: 82, mozjpeg: true }).toFile(join(root, 'public/img/sets', `${t.slug}.jpg`));
    console.log('rendered', t.slug);
  }
  ws.close();
} finally {
  edge.kill();
  await sleep(500);
  rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
}
process.exit(0);
