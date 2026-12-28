# Panes, the handover

## 3.1 Shell, splitter and toolbar

**Received.** [Shell](../elements/panes.md#shell), [the held pane](../elements/panes.md#shell-the-pane-that-holds-the-focus), [splitter](../elements/panes.md#splitter), [toolbar](../elements/overlays.md#toolbar). Four patches and one edit by hand.

**Done.** The four patches applied cleanly, in the order given. By hand: `#move` in `splitter.ts` calls `#sync()` before it sends `input` (since the join the `value` setter does it). "her" made "their" in a comment of `shell.ts` and one of `toolbar.ts`.

**Checked.** Chromium 153, Firefox 155 and WebKit 26.6 under Playwright, after `pnpm build`. "Before" is a fresh copy at `3e5dec1`.

- `element-panes-lead.mjs shell room focus splitter pages keys rows`: every line holds but two on `dev/properties.html`, which wait (see 3.2). Before, `shell`, `room`, `focus`, `splitter` and `pages` failed. `keys` and `rows`, the tree's, hold before and after.
- `before-phase-3.mjs shell`: all 27 lines hold. Before, 15 failed and 12 held.
- `element-overlays-lead.mjs --built toolbar`: all 27 hold. Before, 18 failed and 9 held.
- A probe of our own, not kept. A listener on `input` reads `aria-valuenow` and the pane's width, by key and by drag: both are new. With the `#sync()` line taken out of the built script, `aria-valuenow` is still new and the width is old. So the attribute alone proves nothing: the setter has always written it at once.
- The same probe, and back again: narrow, phone and wide twice with the caret in the pane, each as it should be. A pane closed by its dock stays closed after narrow and wide. A splitter hidden with its pane comes back with it.
- `pnpm build && pnpm typecheck && pnpm test`: all passed, 111 tests.

**Guessed.** Nothing about the code. `splitter.md` was not given a sentence on the order of `#sync` and `input`.

**Left.** Found and not repaired:

- Declined, since task 6.1 rules so: a toolbar with every button unavailable gives the stop to the first. When the app then enables another, the stop stays on the unavailable one, though nobody has focused it. Before, it went to the enabled one.
- A script that writes `.value` and sends `input` itself, as the buttons of `dev/shell.html` and of `splitter.md` do, still reads the old width in that event: 322 px, then 380. Repaired at the join: the `value` setter sizes the pane at once.
- Scouts' probes that describe the kit as it was now fail, as they should: `element-shell.mjs` (it stops, a line it edits is gone), `element-shell-room.mjs` (6), `element-splitter.mjs` (20), `element-toolbar.mjs` (38). All four pass before. `tried-panes.mjs` needs copies named in the environment and judged nothing.

Not tried: installed browsers, a screen reader, a finger, the pages by eye.

## 3.2 Properties

**Received.** [Properties](../elements/panes.md#properties) and its part of `panes-ready.patch`, without `dev/page.js`.

**Done.** The patch applied cleanly. Nothing by hand.

**Checked.**

- `element-panes-lead.mjs properties`: all hold in the three engines, the mark in forced colours in Chromium and Firefox. Before, the names, the words and the mark failed.
- `element-panes-lead.mjs pages`: on this branch *Take theirs* works on `dev/properties.html`, and the page then throws `getElementById is not a function`. In a copy with the join's `dev/page.js` laid in, all of `pages` holds.
- `element-properties.mjs`, a scout's: 13 lines fail, as they should. It passes before.
- `pnpm build && pnpm typecheck && pnpm test`: all passed, 111 tests.

**Guessed.** Nothing.

**Left.** The join applies `dev/page.js` from `panes-ready.patch`. Not tried: a screen reader, a real contrast theme.

**Repaired.** After the checkers.

- Two wide panes squeezed both docks to 12 px at 1100 by 600, since a dock that scrolls has no least width. `flex-shrink: 0`. Without it `element-panes-lead.mjs shell` fails: `[12,12]`, expected `[67,67]`.
- A pane over the main one that was already open before the shell went narrow closed its side's others on widening. `#fit` now passes it over, and the comments and `shell.md` say which pane takes its side's place. Without the line, the two rows with two panes on one side fail. The control, a pane closed before and opened while narrow, holds.
- A value with no unit and no reset after it, an `output` above all, did not take the unit's column, and "1 of 3" wrapped. The selector in `properties.css` now takes a value that is last or has a button, words or a notice after it. With the old selector `properties` fails in both directions.
- The last line of the `value` setter in `splitter.ts` had never been seen to fail. Without it `pages` fails: whoever hears `input` reads the old width.
- `shell.md` now says that an editable element with `autofocus` counts as one nobody has written in, and `CHANGELOG.md` that a dock clips past its padding.

Declined: `splitter.value` written before the script.
