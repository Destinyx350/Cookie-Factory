#!/usr/bin/env node
// Cover images and preview videos for game portals (CrazyGames asks for landscape, portrait and square covers
// plus a 15–20 s landscape 16:9 and portrait 2:3 video at 1080p, without an opening title card).
//
//   node tools/portal-art.js            covers only
//   node tools/portal-art.js --video    also the two videos (needs ffmpeg, docs/trailer.mp4 and
//                                       dist/trailer/trailer-phone.mp4 from `node tools/trailer.js --phone`)
//
// Writes dist/portal-art/: cover-landscape.png (1920×1080), cover-portrait.png (1200×1800),
// cover-square.png (1200×1200), video-landscape.mp4 (1920×1080), video-portrait.mp4 (1080×1620).
// The cookie and building icons are taken from the game itself (its SVG art), so they stay sharp at any size.
// Fonts: Fredoka and Figtree from tests/node_modules/@fontsource (cd tests && npm install), else a system font.
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const ROOT = path.join(__dirname, '..');
const { chromium } = require(path.join(ROOT, 'tests/node_modules/playwright'));
const { serve } = require(path.join(ROOT, 'tests/lib.js'));
const OUT = path.join(ROOT, 'dist/portal-art');
const VIDEO = process.argv.includes('--video');

const font = (pkg, file) => {
  const f = path.join(ROOT, 'tests/node_modules/@fontsource', pkg, 'files', file);
  return fs.existsSync(f) ? 'url(data:font/woff2;base64,' + fs.readFileSync(f).toString('base64') + ')' : null;
};
const FONTS = [['Fredoka', font('fredoka', 'fredoka-latin-700-normal.woff2'), 700], ['Figtree', font('figtree', 'figtree-latin-700-normal.woff2'), 700]]
  .filter(f => f[1]).map(([n, u, w]) => '@font-face{font-family:"' + n + '";src:' + u + ' format("woff2");font-weight:' + w + '}').join('');

// Take the cookie and a few building icons out of the real game (offline, prepared save).
async function gameArt(browser, port) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 820 }, serviceWorkers: 'block' });
  await ctx.route(/supabase\.co|fonts\.(googleapis|gstatic)\.com|sdk\.crazygames|gamedistribution/, r => r.abort());
  await ctx.addInitScript(() => { try { localStorage.setItem('keksfabrik-save-v1', JSON.stringify({ name: 'Cover', b: [40, 30, 20, 12, 8, 6, 4, 3, 2, 1], cookies: 1e9, run: 1e10, all: 1e10, t: Date.now(), tut: { i: 15, hide: 1 }, opt: { lang: 'en', start: false, g3d: false } })); localStorage.setItem('keksfabrik-chests', '3'); } catch (e) {} });
  const p = await ctx.newPage();
  await p.goto('http://localhost:' + port + '/index.html'); await p.waitForTimeout(1200);
  const art = await p.evaluate(() => {
    const ck = document.querySelector('#cookie svg');
    const icons = [...document.querySelectorAll('#buildList .row svg')].slice(0, 8).map(s => s.outerHTML);
    const defs = [...document.querySelectorAll('svg defs')].map(d => d.outerHTML).join('');
    return { cookie: ck ? ck.outerHTML : '', icons, defs };
  });
  await ctx.close();
  if (!art.cookie) throw new Error('portal-art: no cookie SVG found in the game');
  return art;
}

function coverHtml(kind, art) {
  const W = { landscape: 1920, portrait: 1200, square: 1200 }[kind], H = { landscape: 1080, portrait: 1800, square: 1200 }[kind];
  const ck = { landscape: 760, portrait: 860, square: 560 }[kind];
  const title = { landscape: 150, portrait: 150, square: 108 }[kind];
  const icons = art.icons.slice(0, kind === 'landscape' ? 6 : 5).map(s => '<span class="ic">' + s + '</span>').join('');
  const crumbs = Array.from({ length: 14 }, (_, i) => {
    const x = (i * 137) % 100, y = (i * 71 + 13) % 100, s = 40 + (i * 37) % 70, r = (i * 53) % 360;
    return '<span class="mini" style="left:' + x + '%;top:' + y + '%;width:' + s + 'px;height:' + s + 'px;transform:rotate(' + r + 'deg)">' + art.cookie + '</span>';
  }).join('');
  const layout = kind === 'landscape'
    ? '.wrap{display:grid;grid-template-columns:1fr ' + ck + 'px;align-items:center;gap:40px;padding:0 120px}.txt{text-align:left}'
    : '.wrap{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:' + (kind === 'portrait' ? 70 : 30) + 'px}.txt{text-align:center}' + (kind === 'square' ? '.txt{order:2}' : '');
  return '<!doctype html><html><head><meta charset="utf-8"><style>' + FONTS + `
*{box-sizing:border-box;margin:0}html,body{width:${W}px;height:${H}px;overflow:hidden}
body{background:radial-gradient(ellipse at ${kind === 'landscape' ? '72% 50%' : '50% 48%'},#7b3fd6 0%,#3a1a78 38%,#1a1036 78%);font-family:Figtree,system-ui,sans-serif;color:#fff;position:relative}
.rays{position:absolute;left:${kind === 'landscape' ? '72%' : '50%'};top:${kind === 'square' ? '42%' : kind === 'portrait' ? '52%' : '50%'};width:${ck * 2.6}px;height:${ck * 2.6}px;transform:translate(-50%,-50%);
 background:repeating-conic-gradient(rgba(255,214,120,.16) 0deg 9deg,transparent 9deg 22deg);border-radius:50%;
 -webkit-mask:radial-gradient(circle,#000 18%,transparent 66%);mask:radial-gradient(circle,#000 18%,transparent 66%)}
.mini{position:absolute;opacity:.16;filter:blur(1px)}.mini svg{width:100%;height:100%}
.wrap{position:relative;width:100%;height:100%}
.ck{width:${ck}px;height:${ck}px;filter:drop-shadow(0 30px 60px rgba(0,0,0,.55)) drop-shadow(0 0 80px rgba(255,190,80,.35))}.ck svg{width:100%;height:100%}
h1{font-family:Fredoka,Figtree,sans-serif;font-weight:700;font-size:${title}px;line-height:.95;letter-spacing:-.01em;
 color:#fff;text-shadow:0 6px 0 #c06a00,0 12px 30px rgba(0,0,0,.5)}
h1 b{display:block;color:#ffd35a;font-weight:700}
p{font-size:${Math.round(title * .3)}px;font-weight:700;margin-top:${Math.round(title * .22)}px;color:#f3e6ff;letter-spacing:.02em}
.icons{display:flex;gap:18px;margin-top:${Math.round(title * .3)}px;${kind === 'landscape' ? '' : 'justify-content:center'}}
.ic{width:${Math.round(title * .62)}px;height:${Math.round(title * .62)}px;border-radius:22px;background:rgba(255,255,255,.1);border:2px solid rgba(255,211,90,.55);display:grid;place-items:center;padding:12px}
.ic svg{width:100%;height:100%}
${layout}
</style></head><body><div class="rays"></div>${crumbs}<div class="wrap">
<div class="txt"><h1>Cookie <b>Factory</b></h1><p>Bake · Build · Ascend</p><div class="icons">${icons}</div></div>
<div class="ck">${art.cookie}</div></div><svg width="0" height="0" style="position:absolute">${art.defs}</svg></body></html>`;
}

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const port = 8797, srv = await serve(port);
  const browser = await chromium.launch(process.env.PW_CHROMIUM ? { executablePath: process.env.PW_CHROMIUM } : {});
  const art = await gameArt(browser, port);
  for (const [kind, w, h] of [['landscape', 1920, 1080], ['portrait', 1200, 1800], ['square', 1200, 1200]]) {
    const p = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
    await p.setContent(coverHtml(kind, art)); await p.waitForTimeout(400);
    await p.screenshot({ path: path.join(OUT, 'cover-' + kind + '.png') }); await p.close();
    console.log('cover-' + kind + '.png ' + w + '×' + h);
  }
  await browser.close(); srv.close();
  if (VIDEO) {
    const ff = (args) => execFileSync('ffmpeg', ['-loglevel', 'error', '-y', ...args], { stdio: 'inherit' });
    const land = path.join(ROOT, 'docs/trailer.mp4'), phone = path.join(ROOT, 'dist/trailer/trailer-phone.mp4');
    // 18 s of gameplay, skipping the trailer's title card (CrazyGames: no opening transition, 15–20 s, ≤ 50 MB)
    ff(['-ss', '3', '-t', '18', '-i', land, '-vf', 'scale=1920:1080:flags=lanczos,fps=30', '-an', '-c:v', 'libx264', '-crf', '20', '-preset', 'slow', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', path.join(OUT, 'video-landscape.mp4')]);
    console.log('video-landscape.mp4 1920×1080');
    if (fs.existsSync(phone)) {
      ff(['-ss', '3', '-t', '18', '-i', phone, '-vf', 'crop=iw:iw*1.5:0:(ih-iw*1.5)/2,scale=1080:1620:flags=lanczos,fps=30', '-an', '-c:v', 'libx264', '-crf', '20', '-preset', 'slow', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', path.join(OUT, 'video-portrait.mp4')]);
      console.log('video-portrait.mp4 1080×1620');
    } else console.log('No dist/trailer/trailer-phone.mp4 yet: run node tools/trailer.js --phone first for the portrait video.');
  }
  process.exit(0);
})().catch(e => { console.error(e); process.exit(1); });
