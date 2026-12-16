# UI Refresh and Better Animations (Version 73) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make the whole game look tidier and more polished in its existing cookie-purple style, with livelier animations, on every device and in both looks.

**Architecture:** A screenshot tool captures the same set of views on every device and look. Agents audit those shots, then each area gets its own new CSS file (listed after `08-clean-v47-v48.css`) so agents can work in parallel without touching the same file. New animations live in one new player JS part. The owner sees before/after images after the first areas, before the rest lands.

**Tech Stack:** Plain CSS and JavaScript in `src/`, built by `node tools/build.js`; Playwright (from `tests/node_modules`) for screenshots and browser tests.

**Spec:** `docs/superpowers/specs/2026-12-16-ui-refresh-design.md`

## Global Constraints

- Keep the cookie purple style; no new game mechanics, balance or server changes; the 3D cookie renderer stays as it is.
- Never animate `transform` on an element that contains a `position: fixed` child (`.store` holds the phone tab bar); opening animations use `backwards` fill.
- Every animation is off with `data-motion="off"` and with `prefers-reduced-motion: reduce`.
- No sideways scrolling on phones; works on phone upright and sideways, tablet, desktop, dark and light look, and inside the itch.io frame (`data-embed="1"`).
- No information players use today disappears (payback, milestones, totals stay reachable).
- CSP: no inline event attributes, no `javascript:` links; browser tests use `waitTrue()`, never `page.waitForFunction`.
- All player text in German and English (`tt('Deutsch','English')`).
- Edit `src/` only, then `node tools/build.js`; top-level JS names unique across all parts.
- Release = version 73: README block, `NEWS_VER` 73 + NEWS entry, `sw.js` `keksfabrik-v73`, `version.json` `{"v":73}`, CLAUDE.md section, new screenshots and trailer.

## Review Focus

- Huge numbers and long German words on cards and the counter ("1,23 Quattuordezillionen", "Teigfinger-Meisterklasse") must wrap or shrink, never overflow the card or push the price off screen.
- The light look: every new color, gradient and shine must keep readable contrast there too.
- Buying "Max" or holding a buy key many times a second must not spawn hundreds of flying cookies or stutter (cap the number on screen).
- Phone sideways (short screen, 844×390) and the itch.io frame: header and cards must still fit and scroll.
- Motion off and reduced motion: no flying elements created, no pulsing, windows still open and close.

---

### Task 1: Screenshot tool

**Files:**
- Create: `tools/ui-shots.js`
- Modify: `.gitignore` (add `dist/` if not present)

**Interfaces:**
- Produces: `node tools/ui-shots.js [--out dir] [--tag name]` writes PNGs named `<tag>-<device>-<look>-<view>.png` to `dist/ui-shots/` (default tag `now`). Devices: `desktop` 1280×820, `tablet` 820×1180, `phone` 390×844, `phoneland` 844×390. Looks: `dark`, `light`. Views: `build`, `up`, `ach`, `world`, `shop`, `settings`, `reward`.

- [ ] **Step 1:** Write the tool: serve the repo like `tests/lib.js serve()`, block Supabase and fonts, load `index.html` with a prepared unsealed mid-game save (as in the v70 browser test: buildings `[40,30,20,12,6,3]`, `all: 1e9`, `opt.look` set per look, `tut.i: 15`), hide `#introOv,#awayOv`, close overlays, then open each view (tab click, `#setBtn`, `lbShowMsg`-style reward via the existing reward window `#rwOv`) and screenshot at `deviceScaleFactor: 1`.
- [ ] **Step 2:** Run `node tools/ui-shots.js` → expect 56 files in `dist/ui-shots/` and no page errors printed.
- [ ] **Step 3:** Commit `tools/ui-shots.js`.

### Task 2: Audit (three read-only agents)

**Files:**
- Create: `docs/superpowers/specs/2026-12-16-ui-audit.md`

**Interfaces:**
- Consumes: the `now-*` screenshots from Task 1.
- Produces: the audit list, grouped by area (Header and cookie · Building cards · Dialogs and rewards · Tabs and other panes), each item: what looks bad, where (device/look/view), and the selector or file that draws it.

- [ ] **Step 1:** Agent A audits desktop and tablet shots, agent B phone and phone-sideways, agent C the light look and dialogs; each reads the screenshots and the CSS that draws what they flag.
- [ ] **Step 2:** Merge their lists into the audit doc, drop duplicates, mark the top 10 by impact.
- [ ] **Step 3:** Commit the audit doc.

### Task 3: Shared look (tokens and buttons)

**Files:**
- Create: `src/css/09-v73-basis.css` (listed in `src/order.txt` right after `src/css/08-clean-v47-v48.css`)
- Test: `tests/browser.test.js` (new block `5p. UI refresh (v73)` before `// 6. Layout`)

**Interfaces:**
- Produces: CSS variables on `:root` for both looks: spacing `--s1`…`--s6` (4, 8, 12, 16, 24, 32 px), radii reuse `--r-lg/md/sm`, `--shine` (gradient overlay for primary/gold buttons), `--glow-gold`, easing `--ease-out` (`cubic-bezier(.2,.8,.2,1)`) and `--ease-pop` (`cubic-bezier(.3,1.5,.5,1)`), durations `--d-fast` 140ms, `--d-mid` 260ms. Later tasks use only these names.

- [ ] **Step 1: Failing test** `v73: shared tokens exist in both looks` – for dark and light: `getComputedStyle(document.documentElement).getPropertyValue('--d-mid').trim() === '260ms'` and `--ease-pop` non-empty; primary buttons (`.btn.primary`) have a `background-image` that is not `none`.
- [ ] **Step 2:** Run `cd tests && node run.js browser` → that check fails.
- [ ] **Step 3:** Write the file: tokens, unified paddings and corners for `.btn`, `.seg`, pills and chips, shine on `.btn.primary` and gold buttons, consistent card padding; light-look overrides under the existing light selector. From the audit (`docs/superpowers/specs/2026-12-16-ui-audit.md`, items 4 and 6): one chip style; the selected segment uses `--accent`, not white/near-black; the light look gets purple accents and clearer surface steps (cards vs panel) and darker tab icons. Also fix the English "+0,5 %" upgrade tag (`src/js/05-daten.js:46`) to use the language's number format. Extra test `v73: selected segments use the accent` (computed background of `.seg [aria-pressed="true"]` equals `--accent` in both looks).
- [ ] **Step 4:** Build, run the browser tests → the new check and the phone "no sideways scrolling" checks pass.
- [ ] **Step 5:** Commit.

### Task 4: Header and cookie area

**Files:**
- Create: `src/css/10-v73-kopf.css` (after `09-…`)
- Modify only if needed for markup: `src/page/02-body.html`
- Test: `tests/browser.test.js` block `5p`

**Interfaces:**
- Consumes: Task 3 tokens.

- [ ] **Step 1: Failing test** `v73: the stage is tidy` – on desktop and phone, the chips between the counter and the cookie (`#stage .pill, .tag` lines: weather, boosts, quality, rating) take at most 2 rows (sum of distinct `offsetTop` values ≤ 2) and the top bar fits in one row on phone (`#hdr` height ≤ 64 px).
- [ ] **Step 2:** Run → fails today (3 rows on desktop).
- [ ] **Step 3:** Group the stage chips into one wrapping row with smaller pills, give the counter more room, quieter "per second" line, tidy header icon buttons (same size, spacing tokens). From the audit (items 2, 3, 5, 10): the tab bar fits or scrolls with a visible fade hint on phone and tablet (no tab silently cut off), one badge style, a clear active tab; hint chips sit below the tabs, not above; on phone upright a smaller cookie area so the first building is visible on the first screen, plus a compact sticky counter (`#v73Mini`, cookies and per second) once the counter scrolls out of view; sideways phone header shows the bakery name; toasts don't cover the bottom tab bar. Extra tests: `v73: phone shows a building on the first screen` (first `#buildList .row` top < 844 after load on phone, without scrolling the store) and `v73: every tab is reachable` (each visible `.tab` is inside the tab bar's scroll area: `scrollWidth > clientWidth` implies `.tabs` has class `scrolls`).
- [ ] **Step 4:** Build, run browser tests → pass.
- [ ] **Step 5:** Commit.

### Task 5: Building cards

**Files:**
- Create: `src/css/11-v73-karten.css`
- Modify: `src/js/12-oberflaeche.js` (`updBuild()` row markup only if a new element is needed for the main number)
- Test: `tests/browser.test.js` block `5p`

**Interfaces:**
- Consumes: Task 3 tokens.
- Produces: each row `#buildList .row` shows name + owned count, one main line ("+X per second", class `.main`), the price button; the other numbers (each, total share, payback, milestone) move into `.st` which shows on hover/focus on desktop and on tap of the row's `ⓘ` on touch (`data-open="1"` on the row). The milestone bar stays visible.

- [ ] **Step 1: Failing tests** `v73: building cards show one main number` (row has exactly one visible `.main`, `.st` hidden until the row gets `data-open`) and `v73: details stay reachable` (after tapping the row's info button, `.st` text contains "Payback" and "Milestone").
- [ ] **Step 2:** Run → fails.
- [ ] **Step 3:** Implement; long names and big prices wrap or shrink (Review Focus 1); grid view (`.bgrid`) keeps working.
- [ ] **Step 4:** Build, run all browser tests (the v59 building card tests must still pass).
- [ ] **Step 5:** Commit.

### Task 6: Checkpoint – before/after for the owner

- [ ] **Step 1:** Run `node tools/ui-shots.js --tag after` and put before/after pairs (desktop build, phone build, phone light build) side by side into one image per pair with ffmpeg (`hstack`) in the scratchpad.
- [ ] **Step 2:** Send them to the owner and wait for an OK or changes before Task 7.

### Task 7: Dialogs and rewards

**Files:**
- Create: `src/css/12-v73-fenster.css`
- Test: `tests/browser.test.js` block `5p`

**Interfaces:**
- Consumes: Task 3 tokens; `confetti(n)` (`12-oberflaeche.js`).

- [ ] **Step 1: Failing test** `v73: the reward window opens with a pop` – opening `#rwOv` gives its panel an animation whose name contains `pop` (computed `animation-name`), and with `data-motion="off"` the animation name is `none`.
- [ ] **Step 2:** Run → fails.
- [ ] **Step 3:** Unified dialog panels (header, body, footer spacing), pop-in using `--ease-pop` with `backwards` fill on the panel (never on `.store`), `confetti(40)` when a reward window opens (hook in the new JS part of Task 8), softer backdrop blur.
- [ ] **Step 4:** Build, run browser tests → pass.
- [ ] **Step 5:** Commit.

### Task 8: Animations

**Files:**
- Create: `src/js/43zc-v73-animationen.js` (player part, in `src/order.txt` before `src/js/44-v40-admin-bestenliste-verwalten.js`), `src/css/13-v73-animationen.css`
- Modify: `src/js/12-oberflaeche.js` (call hooks from `buyBuilding`/`buyUpgrade`, guarded by `v73Ready`), `src/js/43o-v59-oberflaeche-plus.js` only if tab glide needs `paneIn`
- Test: `tests/browser.test.js` block `5p`

**Interfaces:**
- Produces: `var v73Ready`; `animOk() -> boolean` (false when `data-motion="off"` or reduced motion); `flyCookies(fromEl: Element, toEl: Element, n: number) -> void` (at most `FLY_MAX` = 12 `.fly` elements on screen in total, each removed after its animation, ≤ 900 ms); `popShine(el: Element) -> void` (adds `.pop` class, removed on `animationend`); `countPulse() -> void` (on `els.count` when cookies jump by ≥ 10 % in one tick, at most every 1.5 s); tab glide: an underline element `#tabInk` under the active `.tab`, moved with `left/width` transitions (not `transform` on `.store` or its ancestors).

- [ ] **Step 1: Failing tests**
  - `v73: buying a building sends flying cookies` – after clicking a buy row, `.fly` count > 0 within 300 ms and 0 again after 1.5 s.
  - `v73: buying fast keeps at most 12 flying cookies` – 30 buys in a row → max `.fly` count seen ≤ 12.
  - `v73: motion off makes no flying cookies` – with `data-motion="off"`, buying creates no `.fly`.
  - `v73: the tab underline follows the open tab` – after selecting Upgrades, `#tabInk` overlaps the Upgrades tab horizontally.
  - `v73: no transform animation on the store` – `getComputedStyle(document.querySelector('.store')).animationName === 'none'` during and after a tab switch.
- [ ] **Step 2:** Run → fail.
- [ ] **Step 3:** Implement; unlock pop on new upgrade rows and achievements (`popShine`), confetti on reward windows (Task 7). Audit bugs (item 9): `shake()` in `src/js/12-oberflaeche.js` must shake `.stage`, never `.wrap`; `animOk()` and the existing `reduced` flag honour `prefers-reduced-motion` by default (the default `motion` option keeps the system setting unless the player chose "on" explicitly; listen for changes). Unify durations/easings of existing animations onto the Task 3 tokens where touched. Extra test `v73: shake never moves the wrap` (after triggering an ascension, `getAnimations()` on `.wrap` is empty).
- [ ] **Step 4:** Build, run the full suite (`cd tests && bash setup-db.sh && node run.js`) → all pass.
- [ ] **Step 5:** Commit.

### Task 9: Final check and release

**Files:**
- Modify: `README.md`, `src/js/09-neue-gebaeude-bilder-handyspiel-stil.js` (`NEWS_VER` 73, NEWS entry), `sw.js`, `version.json`, `CLAUDE.md` (section "UI refresh (version 73)"), `docs/gameplay.png`, `docs/start-screen.png`, `docs/trailer.*`

- [ ] **Step 1:** A fresh agent runs `node tools/ui-shots.js --tag final`, goes through every shot against the audit's top 10 and the Review Focus, and reports anything left; fix what it finds.
- [ ] **Step 2:** Update the docs listed above; retake `node tools/trailer.js --shots` and `node tools/trailer.js`.
- [ ] **Step 3:** `node tools/build.js --check`, full test suite → all pass.
- [ ] **Step 4:** Commit, push, PR, wait for GitHub `Tests`, merge, check the live `NEWS_VER` and the itch.io upload, give the owner the devlog.
