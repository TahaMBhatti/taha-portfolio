# Progress — taha-portfolio

Where the site is and what happens next. Past decisions and bug fixes are in [DECISIONS.md](DECISIONS.md).

**Live site:** https://tahambhatti.github.io/taha-portfolio/
**Now working on:** Step 5 — real-visitor pass

How to update: tick a box by changing `[ ]` to `[x]`. When a step is done, add one dated line to DECISIONS.md.

## Plan

- [x] 1. Close out the mockup (re-snapshot, final design picks, freeze new effects)
- [x] 2. ~~Rename GitHub username~~ (dropped, keeping TahaMBhatti)
- [x] 3. Convert the mockup to a plain HTML/CSS/JS site
- [x] 4. Deploy to GitHub Pages
- [x] 5. Real-visitor pass (details below)
- [x] 6. Work section (details below)

## Step 5 — Real-visitor pass

Only fix bugs a real visitor would hit: broken, unreadable, stuck, or layout jumps. Cosmetic nitpicks go to the ideas list.

- [x] Phone layout verified in browser at 320, 390 and 430px, including bilingual sticky navigation
- [x] Skippable intro (click/tap/key): full on first visit, short on a new session, none within a session (`?intro=1` replays the full one)
- [x] Respect prefers-reduced-motion
- [x] Checked browser layout at 1366, 1440 and 1920px, including 1366 × 600
- [x] Confirm `section[id^="sec-"]{transform:translateZ(0)}` made it into the real site

## Step 6 — Work section

- [x] Entry #1: this portfolio
- [x] Entry #2: JWKS server
- [x] Connect the résumé buttons to the actual résumé

## (Current) After launch

- [ ] Hover descriptions on the main menu
- [ ] Sound toggle (off by default)
- [ ] Ways to avoid false floor (intuitively make user want to scroll)

## Ideas (not planned yet)

- Glass shatter transition
- Water shader
- Smaller IME suggestion box
- Section titles arriving as tiles
- At 1440×900 in Japanese, the 自己紹介 hover tiles run about 13px off screen
- Between about 802 and 846px wide, the hover hint may wrap in one language only (estimated, not tested)
