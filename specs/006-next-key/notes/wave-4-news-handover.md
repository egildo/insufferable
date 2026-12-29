# Wave 4: callout, status, toast, log; empty; breadcrumb, pagination, disclosure

Built on `d68c6de`, branch `wave-4-news`. Without task 4.1. "Base" is a fresh built copy of `d68c6de`. Probes run in Playwright's Chromium 153, Firefox 155 and WebKit 26.6; forced colours are emulated, in the first two.

## 4.3 Callout, status, toast on paper, log

**Received.** `news.patch`, without the five files of the integrator.

**Done.** Applied cleanly. One change of mine, in a comment of the script in `log.md`: "says she went up" is now "says the reader went up". The probe's copy of the script has no comments, so it stands.

**Checked.**

- `element-news-lead.mjs --built`: 111 lines hold, none fails. On the base it fails on the marks in forced colours, the toast on paper and the log's columns.
- `tried-news.mjs`: does not run as written, since it lays the patches on `cda1976` and they have since been rebased on `manual.md`. Run from the base copy with `d68c6de` in its place and `--exclude=guide.md`: 44 lines hold, with its own "today" controls.
- `element-status-shape.mjs`: its "today" and "exact" lines for forced colours and for paper without grounds now fail, as they should. 72 lines hold on the base, 67 here.
- `element-toast-paper.mjs`: the "no rule" lines now fail, because the kit has the rule. They hold on the base. The other lines hold.
- The script of `log.md`, taken from the file, in the shell's pane at 1280 and 390: at the end when first opened and after five closings; a reader who has gone up is left there, also through a closing; back at the end it follows again. With the `ResizeObserver` line taken out it fails.
- Printed and seen again (print media, and a real PDF in Chromium): the toast and the mark are as before.

**Guessed.** How to run `tried-news.mjs`.

**Left.** For the join: `dev/page.css` (until its `time + span` rule is out, a line without a mark starts in the mark's column, on `dev/log.html` and in every page's event log), the four marks of `dev/index.html` (their words are written twice until then), `manual.md`, `specs.md`, and `guide.md` by hand. `CHANGELOG.md`. No screen reader, no real Windows theme, no grey printer.

**Repaired, after the join.** In a log that keeps only its last lines, the script of `log.md` stopped following at the first line taken away, since the browser's scroll anchoring moved the box up. It sets `overflow-anchor` to `none` while it follows.

## 4.5 Empty

**Received.** `records-empty.patch`.

**Done.** Applied cleanly. The patch said "Ask her for access"; it says "Ask them".

**Checked.**

- `element-records-pages.mjs empty`: all lines hold. On the base the `h6` colour and the document's line fail, and the probe stops at the link that is not there.

**Guessed.** Nothing.

**Left.** The announcement, not heard.

## 4.6 Breadcrumb, pagination, disclosure

**Received.** `places-ready.patch`, its three elements only, and `places-paper.patch`.

**Done.** Applied cleanly. No change of mine.

**Checked.**

- `BUILT=1 PAPER=1 element-places-lead.mjs`: every line of pagination and disclosure holds (on the base they fail). The lines that still fail are the tabs', for wave 5: in *forced colours*, "strip: only the selected tab has a line" and "pill: only the selected one is underlined"; in *tabs*, "in a form, a tab with no type", "Enter in the field still saves" (Firefox), "a chord chooses no tab", "a key already cancelled", "a hidden tab is passed over", "a tab put in front", "the same on a page saved and restored".
- `element-breadcrumb.mjs`: one line fails, "link true looks like a plain link", the same on the base: wave 2 gave a current link its own look. `places.md` calls that harmless.
- `element-disclosure.mjs`: the lines named "control" and "pages before" now fail, because the kit has the rules. All 118 hold on the base.
- `href="#"` is in neither file of the breadcrumb.
- The current page, as link and as button, and the breadcrumb's last step, as link and as `span`: the same at rest and under the pointer, ringed when focused, underlined only on the current page in forced colours, and as before afterwards. On the base the pointer lines and the underline fail.
- Folds in a card, a table's cell and a property row: all print, and on the screen again are as before, also after being opened and closed, and printed once more. Folds in the shell's panes print and come back. A link into a fold at the head of a pane scrolls nothing, where without the room the pane scrolls 109 px and its header leaves.

**Guessed.** Nothing.

**Left.** `dev/index.html` at the join. `pnpm figcraft` moves two variables of the pagination item (not run here). Printing from installed Safari and Firefox, a real Windows theme: not tried.

## Probe lines that fail on purpose since wave 4 (29 December 2026)

These recipe probes and `element-tag.mjs` hold controls that describe the kit before wave 4; each line named here fails, or stops its part, because the kit now does the job, and all of them hold on d68c6de. A link or button and a menu: `recipe-what-else-break-2` ("limit, longer", the long reason now wraps), `recipe-what-else-button-in-a-row` (the menu is named after the row's own button, ids are not doubled, Down in a vertical toolbar moves), `recipe-what-else-grid-down` ("open menu": Down in a grid moves to the next row and opens nothing), `recipe-what-else-lead` ("a long reason runs out of the window"; the parts "Delete, then Escape in the dialog" and "the unavailable item refuses" stop where a control takes out a line the page no longer has, so their later lines are not run), `recipe-put-me-back-lead` (the four "control ... from a menu" lines; it stops altogether at part 2c, which alters a line of `menu.js` that is gone; parts 3 to 5 pass with 2c left out) and `recipe-put-me-back-trial` ("menu as shipped" and "listener hides it": the focus comes back to the button; part 1 stops at the altered `menu.js` line, so its later variants are not run; "layers ... and the focus" in WebKit: the focus now comes back). Folds, paper and `hidden`: `recipe-all-or-one-part-fold-paper` ("control, neither", "B, naive" and "bare text ends a few pixels from the edge": the kit prints closed folds, with the room an open one has), `recipe-all-or-one-part-lead` ("margin false" and "print media, control, no rule"), `recipe-tell-me-what-happened-specimen` ("a toast is on paper") and `element-tag` (part 1: hidden tags are no longer drawn). Older than wave 4, and failing on d68c6de too: the toolbar lines of part 6 in `recipe-put-me-back-lead` and part 4 of `recipe-put-me-back-trial` ("toolbar.js no longer holds"), the "closest('form')" page error of part 1b, and "320: table inside the window" in `recipe-all-or-one-part-specimen` (8 px sideways).
