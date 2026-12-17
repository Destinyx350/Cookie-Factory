# UI refresh and better animations (version 73) – design

## Intent
The owner wants the game to look good everywhere and feel livelier, with better animations, so it comes across as a polished game to players on itch.io and the website. Work is done by several agents.

## Goals
- Tidier, more "juicy" mobile-game look in the existing cookie purple: less clutter at the top, consistent spacing and corners, softer gradients and shine on important buttons.
- Bigger, clearer building cards with one main number instead of three info lines (details stay reachable).
- Animations: cookies fly from the counter to the card on purchase; unlocks pop with a small shine; rewards open with confetti; tabs glide; the counter pulses on big jumps.
- Works on phone (upright and sideways), tablet, desktop, in both looks (dark and light), and embedded on itch.io.

## Non-goals
- No new game mechanics, balance or server changes.
- No change to the 3D cookie renderer.

## Anti-goals (failure even if it works)
- Breaking the phone tab bar (no `transform` animation on elements that contain `position: fixed` children; opening animations use `backwards` fill).
- Ignoring "motion off" (`data-motion="off"`) or reduced-motion preferences.
- Slower frames in hot paths, layout jumps, or sideways scrolling on phones.
- Losing information players use today (payback, milestones, totals).

## Constraints
- Edit `src/` parts only, run `node tools/build.js`; new CSS at the end of `src/css/08-clean-v47-v48.css` or a new CSS file listed after it; new JS in a new `src/js/43zc-v73-….js` player part before `44-…` in `src/order.txt`.
- CSP has no `'unsafe-inline'` for scripts: no inline event attributes; tests can't use `page.waitForFunction`.
- All player text in German and English.
- Every release updates README, NEWS, sw.js, version.json, CLAUDE.md; screenshots and trailer are retaken because the look changes.

## Approaches
1. **Polish pass with agents (chosen):** three agents first audit screenshots on all devices and both looks and list what looks bad; then agents rebuild one area each (header and cookie, building cards, dialogs and rewards, animations); a final agent checks everything on phone and desktop. Before/after images are shown to the owner before the big rebuild lands.
2. Full redesign from scratch (new layout, new style): bigger visual jump, but high risk across many devices and features and a much longer job.
3. Animations only: cheapest, but doesn't fix the cluttered look the owner wants gone.

## Left to the builder
Exact colors, spacing scale, easing curves and which details move into a fold on the building cards, as long as the goals and anti-goals hold.
