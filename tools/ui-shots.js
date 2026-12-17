#!/usr/bin/env node
// Takes the same set of screenshots on every device and in both looks, so UI changes can be compared.
//
//   node tools/ui-shots.js [--out dir] [--tag name]
//
// Views: stage (cookie and counter), the tabs build/up/ach/world/shop, settings, the reward window and the same window as a notice.
// Writes <tag>-<device>-<look>-<view>.png (default tag "now") to dist/ui-shots/. Run node tools/build.js first.
// Needs the test tools (cd tests && npm install). Plays offline with a prepared mid-game save.
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
const { chromium } = require(path.join(ROOT, 'tests/node_modules/playwright'));
const { serve } = require(path.join(ROOT, 'tests/lib.js'));
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 && process.argv[i + 1] ? process.argv[i + 1] : d; };
const OUT = path.resolve(arg('--out', path.join(ROOT, 'dist/ui-shots'))), TAG = arg('--tag', 'now');
const DEVICES = {
  desktop: { viewport: { width: 1280, height: 820 } },
  tablet: { viewport: { width: 820, height: 1180 }, isMobile: true, hasTouch: true },
  phone: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true },
  phoneland: { viewport: { width: 844, height: 390 }, isMobile: true, hasTouch: true },
};
const LOOKS = ['dark', 'light'];
const TABS = ['build', 'up', 'ach', 'world', 'shop'];

const save = look => ({
  name: 'Sunny Bakery', b: [40, 30, 20, 12, 6, 3, 1], cookies: 2.5e8, run: 1e9, all: 1e9, clicks: 900, gold: 6,
  chips: 0, asc: 0, t: Date.now(), tut: { i: 15, hide: 0 }, opt: { lang: 'en', start: false, look, news: 999 },
  ret: { n: 3, a: '', s: '' },
});

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const port = 8795, srv = await serve(port);
  const browser = await chromium.launch(process.env.PW_CHROMIUM ? { executablePath: process.env.PW_CHROMIUM } : {});
  let n = 0;
  const errs = [];
  for (const [dev, opts] of Object.entries(DEVICES)) for (const look of LOOKS) {
    const ctx = await browser.newContext(Object.assign({ deviceScaleFactor: 1, serviceWorkers: 'block' }, opts));
    await ctx.route(/supabase\.co|fonts\.(googleapis|gstatic)\.com/, r => r.abort());
    await ctx.addInitScript(s => { try { localStorage.setItem('keksfabrik-save-v1', JSON.stringify(s)); localStorage.setItem('keksfabrik-chests', '3'); localStorage.setItem('keksfabrik-acchint', JSON.stringify({ n: 3, t: Date.now() })); } catch (e) {} }, save(look));
    const p = await ctx.newPage();
    p.on('pageerror', e => errs.push(dev + '/' + look + ': ' + e.message));
    await p.goto('http://localhost:' + port + '/index.html');
    await p.waitForTimeout(900);
    if (await p.isVisible('#stGo').catch(() => false)) await p.click('#stGo');
    await p.addStyleTag({ content: '#introOv,#awayOv,#accHint{display:none!important}' });
    const closeAll = () => p.evaluate(() => document.querySelectorAll('.overlay').forEach(o => { o.hidden = true; }));
    await closeAll(); await p.waitForTimeout(600);
    const shot = async view => { await p.screenshot({ path: path.join(OUT, TAG + '-' + dev + '-' + look + '-' + view + '.png') }); n++; };
    await p.evaluate(() => document.querySelector('.stage').scrollIntoView({ block: 'start' })); await p.waitForTimeout(300); await shot('stage');
    for (const t of TABS) {
      const ok = await p.evaluate(t => { const e = document.querySelector('.tab[data-tab="' + t + '"]'); if (!e || e.hidden) return false; e.click(); return true; }, t);
      if (!ok) { console.log('skip ' + dev + '/' + look + '/' + t + ' (tab not open yet)'); continue; }
      await p.waitForTimeout(500); await shot(t);
    }
    await p.evaluate(() => document.querySelector('.tab[data-tab="build"]').click());
    await p.click('#setBtn'); await p.waitForTimeout(500); await shot('settings'); await closeAll(); await p.waitForTimeout(300);
    // the reward window, filled like a leaderboard prize
    await p.evaluate(() => {
      const $ = id => document.getElementById(id);
      $('rwOv').dataset.kind = 'reward'; $('rwBurst').textContent = '🏆'; $('rwT').textContent = 'Leaderboard prize!';
      $('rwBody').innerHTML = '<p>You made it to the top. Your reward:</p><div class="rwline"><span class="rwmed m1">🥇</span><span><b>#1 · Week 50</b><small>+25 gems · +30 minutes of cookies</small></span></div>';
      $('rwClose').textContent = 'Great!';
      $('rwOv').hidden = false;
    });
    await p.waitForTimeout(800); await shot('reward'); await closeAll(); await p.waitForTimeout(300);
    // the same window as a calm notice (a warning), with the neutral button
    await p.evaluate(() => {
      const $ = id => document.getElementById(id);
      $('rwOv').dataset.kind = 'note'; $('rwBurst').textContent = '⚠️'; $('rwT').textContent = 'Warning';
      $('rwBody').innerHTML = '<p><b>Be nice in chat</b></p><p class="small">Strike 1 of 4. This is only a warning.</p><p class="small">Strikes count for 180 days.</p>';
      $('rwClose').textContent = 'OK';
      $('rwOv').hidden = false;
    });
    await p.waitForTimeout(600); await shot('notice');
    await ctx.close();
  }
  await browser.close(); srv.close();
  console.log('Wrote ' + n + ' screenshots to ' + path.relative(ROOT, OUT) + (errs.length ? '\nPage errors:\n  ' + errs.join('\n  ') : ''));
  process.exit(errs.length ? 1 : 0);
})();
