# Cookie Factory · metrics log

Data from the game's own server (Supabase: `kf_days`, `kf_presence`, `kf_steps`). One row per player id and day; "portal" = itch.io, "web" = GitHub Pages, "app" = installed web app.

## 2026-12-17 · builds 66–73 (mixed) · cohort 70 players with a full 7-day window · source: organic (itch.io + website) · geo: unknown (mostly English/German)

| Metric | Value | Threshold (source, month) | Status |
|---|---|---|---|
| New players per week | ~60 in the week of Nov 9, then 1–3 per week (Dec: 1, likely the owner) | — | ❌ almost no traffic |
| D1 retention, all | 11.4 % (8 / 70) | 10–15 % "strong" on CrazyGames (CrazyGames docs, 2026); ~22 % mobile median (GameAnalytics, 2026 report) | ⚠️ borderline |
| D1 retention, itch.io | 3.6 % (2 / 55) | same | ❌ |
| D1 retention, website | 40 % (4 / 10) | same | ✅ (tiny cohort) |
| D7 retention, all | 0 % (0 / 70) | ~4 % mobile median (GameAnalytics, 2026 report) | ❌ |
| Came back within 7 days | 14 % (10 / 70) | — | — |
| First-session funnel (of 69 who opened) | 57 % bought a building · 46 % bought an upgrade · 36 % 25 buildings · 32 % tutorial step 5 · 7 % account · 1 ascension | — | ⚠️ 43 % leave before the first purchase |
| Play time, first day | only measured since Nov 13 (7 players, 2–13 min) | PC median session 18 min (GameAnalytics, 2026 report) | ❓ too little data |

Decision: **ITERATE** — the first weak stage is getting players at all (about one new player a week since mid-November), and the only real cohort (itch.io launch week) came before versions 68–73 changed the first minutes and the whole look; there is no fair test of the current game yet.

Actions:
1. Run a CrazyGames Basic Launch with the existing CrazyGames build (`node tools/portal.js --sdk crazygames`): free traffic plus their own CTR, play time, D1 and conversion numbers on hundreds of players.
2. Check the itch.io page: views vs. browser plays in itch analytics, and that the game starts in the page (not behind a "click to launch" screen); post the new trailer as a devlog/update to get a fresh visit spike.
3. After about 2 weeks of new players, compare D1, the first-session funnel and play time for versions ≥ 73 against this entry (admin "New players" and "Play time" cards).

Caveats: cohorts are tiny (directional only); builds 66–73 are mixed; play time and the newer journey steps only exist since Nov 13; itch.io runs the game in a frame, and browsers that clear or partition frame storage can make a returning player look new, so itch.io D1 may read low; no impressions/CTR data from itch.io.

Next check: 2026-12-31, after a CrazyGames Basic Launch or an itch.io update post has brought at least 100 new players on version 73.
