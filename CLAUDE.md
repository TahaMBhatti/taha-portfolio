# CLAUDE.md — taha-portfolio

Context for Claude Code working in this repo. Read it fully before starting.

## Who / what

- Owner: Taha (GitHub **TahaMBhatti**; keeping this username, no rename). Third-year CS + Japanese student at UNT, aiming to work in CS in Japan.
- This is his personal portfolio site and his first real project. It should make recruiters *feel* something with minimal reading. Style: Persona 5 UI layout with Persona 3 Reload colors. Bilingual EN/日本語 with an animated language switch.
- He's new to repos, plain HTML/CSS/JS and deploying, and **wants to learn the process**. Briefly explain what you're doing and why (commands, file layout, git steps). Don't just dump code. Keep explanations short.
- He's direct: finish the task, verify it, and explain only as much as needed.

## Machines & git

- Windows PC: `C:\Users\tahab\projects\taha-portfolio` (`core.autocrlf true`)
- MacBook: `~/projects/taha-portfolio` (`core.autocrlf input`; Homebrew + `gh` installed)
- Keep code out of synced folders (OneDrive/iCloud).
- Workflow: `git pull` before starting, then commit + push when done. Make small commits with clear messages. Commit and push only when Taha says so, or at a step he agreed to.

## Repo layout today

- `mockup/Main.dc.html`: snapshot of the design mockup (a Claude Design canvas, https://claude.ai/artifact/JtCvA9HUJEKQTyu8Gii5DV). **Reference only. It doesn't run on its own** (it needs the canvas runtime `support.js`, which isn't in the repo). Treat it as the spec and source to port from. Don't edit it.
- `mockup/canvas.json`, `mockup/README.md`: canvas metadata.
- `README.md`: placeholder.
- `index.html`, `css/style.css`, `js/*.js`: the real static site (step 3). JS modules: `data.js` (EN/JP text), `state.js` (shared state + helpers), `menu.js` (hover tiles + watermark), `lang.js` (ripple language switch, freeze/animBoxes fixes), `nav.js` (progress, top bar, 7-combo nav), `intro.js` (intro, slamdown name, タハ retype), `main.js` (wires it up).

## How the mockup file works (to read it when porting)

- `<x-dc>` holds the markup as a template. `{{name}}` placeholders and `<sc-if>` blocks are filled in from `renderVals()` in the script. Event attributes like `onClick="{{nameHover}}"` are bound to handlers returned there too.
- The script is `<script type="text/x-dc" data-dc-script data-props="…">`. `data-props` holds the **Tweak** options and their defaults. The component is a class with React-like lifecycle methods (`constructor`, `componentDidMount`, `componentDidUpdate`, `componentWillUnmount`) and `this.setState`.
- Key pieces:
  - `TXT`: all EN/JP strings, by key (`big0..3`, `small0..3`, `tag1`, `tag2`, `resume`, `hint`, About `ab0`, `ab1a/ab1b/ab1c`, `ab2`, …).
  - `SEGS`: romaji→kana segments for the IME-typing effect.
  - `THEMES`, `INTRO_VARS`, `LFX`: option tables.
  - Intro: `startIntro`, `startReveal`, `queueIntro`, `startName`, `kanaRetype`.
  - Navigation: `jumpTo(i)`, `swipeJump`, `whenLanded`, `stampSection`, `stampHead`.
  - Language switch: `switchLang` → `lx()` per element (ripple) → `ime` / `scramble` / `flap` / `tate`, plus `animBoxes`, `freezeSecs`, `unfreezeSecs`, `finish`.
- Sections: `#sec-top` (hero/main menu), `section#sec-0` Work, `#sec-1` About, `#sec-2` Skills, `#sec-3` Contact. Each section overlaps the one above (`margin-top:-70px`) with a slanted `clip-path` edge.
- Fonts: Google Fonts **Anton** + **Noto Sans JP 700/900**.

## Final design choices (the only ones to build)

These are the Tweak defaults in the mockup and Taha's final picks. Hard-code them. Drop the Tweaks panel and every other option.

| Tweak | Pick |
|---|---|
| theme | p3r |
| menuSel | tiles |
| navFx | 7-combo |
| motion | smooth |
| intro | on |
| introFx | smooth |
| nameIn | slamdown |
| nameFloat | scripted |
| ink | navy |
| accent | #2EC5FF |
| progress | sharp |
| langFx | ripple |

The p5r theme toggle (`switchTheme`) is out unless Taha asks for it.

## Rule: language switcher transitions

**ANY text that changes language through the language switcher must change in the same consistent, smooth manner.** No text may snap, swap instantly, or use its own different transition. This covers all existing and future bilingual text: menu, headings, body paragraphs, hero tags, buttons, labels and hints.

- Put both languages in `js/data.js` and run the change through the shared ripple switch in `js/lang.js`. Don't set translated text directly elsewhere.
- Follow fixes 1–4 below so the transition doesn't cause layout jumps or paint bugs.
- Before calling it done, switch EN → JP → EN while viewing each section and check that every changing piece of text transitions the same way.

## Rule: sections stay in place when switching languages

**Switching between EN and 日本語 must never move any section.** Section tops, heights, slanted edges and the scroll position stay where they are, both during the switch and after it finishes, in either direction. No jumping, hopping, resizing or page growing/shrinking.

- Anything bilingual that differs in length or wraps must reserve room for the longer language (fix 3 below). Keep fixes 2 and 4 in place too.
- Before calling it done, scroll to each section and section edge, switch EN → JP → EN, and check that nothing shifts.

## Hard-won fixes: carry these over or the bugs come back

1. **Slant disappears after a language switch** (Chromium paint bug): `lxIn` animates `filter: blur(8px)→none` on text inside a section with `clip-path`. Fix: `section[id^="sec-"]{transform:translateZ(0)}`. Fallback: drop `filter:blur` from lxIn/lxOut. Side effect: each section is its own layer, so `position:fixed` children inside a section would be positioned against the section.
2. **Never reset a temporarily changed inline style to `''`.** Save the previous value and restore it. (`animBoxes()` blanking `box-sizing` made section headings grow 158→162→173 px and the page hop.)
3. **Bilingual text that can wrap**: use a one-cell CSS grid with the visible text plus hidden EN + JP copies (`visibility:hidden; aria-hidden`), so the box is always as tall as the taller language. Same for the RÉSUMÉ button (sized for both labels).
4. **Freeze section heights during a language switch** (`freezeSecs`/`unfreezeSecs`, plus `overflow-anchor:none`) so nothing jumps mid-switch.
5. **Intro waits for the real fonts** (Noto Sans JP + Anton glyphs + page load, max 3.5 s), not `document.fonts.ready`. The typing/exit timeline uses a stall-capped clock so a slow first frame can't skip letters.
6. The nav banner fires on the click itself, alongside the scroll (cut-in .62 s, floor counter .5 s, menu unlocks after ~0.64 s).

## Content

- Contact: email `tahabhatti1000@gmail.com` (mailto), `https://github.com/TahaMBhatti`, `https://www.linkedin.com/in/tahambhatti` (new tab). No phone or city, on purpose.
- About: angle is that he can work in **both English and Japanese**. Text is in `TXT`.
- Work: currently placeholder cards (`[TECH]` tags). The portfolio itself will be entry #1.

## The plan

1. ✅ Mockup closed out: snapshot committed, final settings picked.
2. ✅ Username stays TahaMBhatti.
3. **Now: convert the mockup into a normal static site.**
   - Plain HTML/CSS/JS, **no build step and no framework** (GitHub Pages serves it as-is). Suggested layout: `index.html`, `css/style.css`, `js/main.js` (split JS into a few files if it helps readability, using `<script type="module">`).
   - Turn the template + `renderVals()` state into plain DOM: real markup in `index.html`, and JS that toggles classes, sets text, and runs the animations directly.
   - Inline styles from the mockup → CSS classes wherever practical.
   - Keep behavior and look identical for the final picks above: intro, name slam, menu tiles, 7-combo nav banner, progress bar, ripple language switch with IME typing, section slants.
   - Test locally with a static server (e.g. `python -m http.server`, or `npx serve`), in Chrome at 1440×900 first. Check cold first load (cache disabled), nav clicks, and EN→JP→EN switches while each section edge is on screen.
   - Commit in sensible chunks.
4. Deploy to GitHub Pages early, even unfinished. URL: `https://tahambhatti.github.io/taha-portfolio/` (or rename the repo to `tahambhatti.github.io` for the short URL; ask Taha). Use relative asset paths so the subpath works.
5. Real-visitor pass: phones/mobile layout, sizing at 1366/1440/1920 and short laptop screens. (Done already: intro retimed to `INTRO_T` in `js/intro.js`, skippable by click/tap/key; full on first visit, short on a new session, none within a session (localStorage `taha-intro-seen` + sessionStorage `taha-intro-session`, mode picked by the head script in index.html; `?intro=1` replays the full one), none under `prefers-reduced-motion`.)
6. Fill Work: the portfolio as entry #1, then a second project.

Later ideas (after launch, not now): hover descriptions on the main menu, opt-in sound toggle (off by default), glass-shatter transition, water shader, smaller IME suggestion box, section-title arrival tiles.

## Tips

- Chrome DevTools → More tools → **Animations**: slow down, scrub and drag animation timings.
- When a visual bug appears, reproduce it first (same window size, same steps) before fixing it.
