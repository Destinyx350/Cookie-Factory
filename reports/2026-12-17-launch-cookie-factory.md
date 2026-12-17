# Launch plan: Cookie Factory on CrazyGames (2026-12-17)

Why: the metrics check of 2026-12-17 (`metrics/cookie-factory.md`) found almost no new players since mid-November and no fair test of the current game (version 73). A free portal launch is the cheapest way to get a few hundred real players and the portal's own numbers.

## Verified terms (checked 2026-12-17)

The CrazyGames docs host could not be opened from the build machine, so these come from search results that quote the official pages; check them once more in the developer portal before uploading.

| Topic | What applies | Source |
|---|---|---|
| Launch stages | **Basic Launch** first: the game goes live for a limited audience without CrazyGames-specific changes; the SDK is optional and monetization is off. Full Launch later needs the SDK (gameplay start/stop, data and user modules where they apply). | [Requirements intro](https://docs.crazygames.com/requirements/intro/), [Technical](https://docs.crazygames.com/requirements/technical/) |
| Basic Launch length | about 7–21 days of limited traffic (third-party guides; confirm in the portal) | [portalready.world](https://portalready.world/portals/crazygames/) |
| What they measure | average play time, Day 1 retention, conversion, and click-through rate (added 23 Nov 2026); strong games often reach 10–15 % D1 | [Basic launch metrics](https://docs.crazygames.com/resources/basic-launch-metrics/) |
| Ads | not allowed in Basic Launch (disabled even if integrated) | [Requirements intro](https://docs.crazygames.com/requirements/intro/) |
| Size | initial download ≤ 50 MB, total ≤ 250 MB, ≤ 1,500 files; ≤ 20 MB for the mobile home page. Our zip: about 1.4 MB, 5 files. | [Technical](https://docs.crazygames.com/requirements/technical/) |
| Accounts | no external login options (Google, Facebook …); guests must be able to play. Own username/password accounts are fine; guests play without one. | [Account integration](https://docs.crazygames.com/requirements/account-integration/) |
| Covers | three images: landscape, portrait, square (exact pixel sizes are shown in the upload form) | [Game covers](https://docs.crazygames.com/requirements/game-covers/) |
| Videos | 15–20 s, ≤ 50 MB, landscape 1080p 16:9 and portrait 1080p 2:3, no opening title card or logo transition | [Game covers](https://docs.crazygames.com/requirements/game-covers/) |
| Exclusivity | **non-exclusive by default**; an optional 2-month exclusivity after Full Launch adds compensation. Don't opt in for now: the game stays on itch.io. | [cinevva guide](https://app.cinevva.com/guides/publish-game-crazygames) |
| Revenue and payouts | performance-based ad share (no fixed public percentage); none in Basic Launch; minimum payout €100, monthly | [portalready.world](https://portalready.world/portals/crazygames/), [playgama](https://playgama.com/blog/business-faqs/poki-vs-crazygames-vs-gamedistribution-revenue-share/) |

## What the CrazyGames build does (version 74)

- Uses the CrazyGames SDK v3 when it loads: `init`, `loadingStop`, and **`gameplayStart` / `gameplayStop`** (stop while the start screen or any window is open, or the tab is in the background).
- The optional "🎬 Watch an ad" button only shows once the SDK is ready; in Basic Launch the first ad fails, and the button then hides for that session.
- No links away from CrazyGames: the share buttons (which link to the own website and invites) are hidden; the itch.io rating button is already off in portal builds.
- Accounts, clubs and the leaderboard still work through the game's own server (guests can play without signing in).

## Sequence

1. **Today:** create a developer account at developer.crazygames.com, finish payout details (Tipalti) so a Full Launch isn't held up later.
2. **Upload:** the `cookie-factory-crazygames` zip (GitHub → Actions → Portal package → newest run → Artifacts), the three covers and two videos from `docs/portal-art/`, and the texts below. Choose non-exclusive.
3. **QA, then Basic Launch** (1–3 weeks): watch their dashboard (play time, D1, conversion, CTR) next to our own admin cards ("New players", "Play time", source = portal).
4. **2026-12-31 metrics check** (`metrics/cookie-factory.md`): if D1 ≥ 10 % and play time looks healthy, ask for Full Launch; if CTR is low, try another cover; if D1 is low, work on the first minutes.
5. In parallel: post the new trailer as an itch.io devlog/update.

## Store texts (English)

**Title:** Cookie Factory

**Short description:** Bake cookies, build a sweet empire and ascend for heavenly chips in this cozy idle clicker.

**Description:**
Tap the big cookie to bake, then let your bakery do the work. Hire grannies, open farms, mines and factories — 23 buildings in all — and watch your cookies per second explode.

- 349 upgrades and 200 achievements
- Ascend to earn heavenly chips and unlock a big upgrade tree
- Golden cookies, boosts, orders from customers and a world map with expeditions, a garden and pets
- Customer reviews, daily rewards and welcome chests
- Keeps baking while you're away
- Original soundtrack with 7 tracks
- Optional free account with leaderboards and clubs
- English and German

**Controls:** Click or tap the cookie to bake (Space or Enter also bakes). Click a building's price to buy it. Everything else is buttons and tabs.

**Tags / categories:** Clicker, Idle, Incremental, Tycoon, Casual, Cookie, Simulation, Upgrade.

## Organic plan (no spend)

- Post one short clip a day for two weeks (TikTok, Reels, Shorts): use `docs/portal-art/video-portrait.mp4` cut into 5–10 s pieces.
- Hook ideas: (1) "From 1 cookie to 1 billion in 60 seconds" (timelapse of the counter); (2) "POV: your granny now runs a cookie factory" (the Granny building + flying cookies); (3) "Rate my bakery" (a customer review popping up, then a 5-star one).
- Link: the CrazyGames page once live (until then the itch.io page).

## Spend rules

No ad spend until the CrazyGames numbers (or our own D1 for version ≥ 73) reach the thresholds in the metrics log; small ad budgets can't measure anything at this size.
