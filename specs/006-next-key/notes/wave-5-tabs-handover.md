# Wave 5, tabs: handover

## 5.1 Tabs

**Received.** The kit at `54e20be`, `places-ready.patch` (the tabs' files only) and `places-held.patch`. Both applied cleanly.

**Done.** Both patches, in `tabs.css`, `tabs.ts` and `tabs.md`. One hand edit: the comment the second patch brings into `tabs.ts` said “she” and “her”, and now says “the one with the focus, or whose panel has it” and “whoever is writing there”. The later patches for `tabs.ts` still apply (`git apply --check`).

**Checked.** Every command from the root of a built copy. “Base” is a fresh built copy of `54e20be`.

- `BUILT=1 PAPER=1 node specs/006-next-key/probes/element-places-lead.mjs`: base, 27 lines fail; after, none. The ones that turned: “strip: only the selected tab has a line” and “pill: only the selected one is underlined”, light and dark, Chromium and Firefox; in the three engines' *tabs* sections, the form, the chord, the cancelled key, the hidden tab, the two name lines, and in Firefox also Enter in the field. One run after the change failed a WebKit line of the pagination (“disabled: the focus”), which held on base and on the next run.
- `node specs/006-next-key/probes/before-phase-3.mjs tabs`: after, all hold. Base: the three late-script lines fail in each engine.
- `node specs/006-next-key/probes/sweep-tabs.mjs`: all hold. Its `hidden =` case inside the strip does not settle, which is its own control.
- `node specs/006-next-key/probes/element-shared-lead.mjs ring --built` and `element-marks.mjs --built`: all hold. Not run on base.
- `element-tabs.mjs` and `element-tabs-panels.mjs` describe the kit before. The first stops because its patch finds no place; the second fails its three lines about a hidden tab in each engine.
- `pnpm build && pnpm typecheck && pnpm test`: pass, 117 tests.
- A script of this run, not kept, in the three engines. The element wakes twice on load of twenty tabs, on a press and on an arrow; once when the app hides a tab or takes it back, moves the strip, puts it back or restores saved HTML; twice when the app draws the strip again. With panels inside the strip: twice on load, once or twice for a write of `hidden` there. Two strips, or one in a panel of another: four on load, two on a press. A shadow root: two on load. No name came twice.
- The same script, late script with someone in the third panel: a field, an editable text, an `iframe`, a nested strip and a panel far down the page all kept the words. An app that draws the strip again, or replaces the element, with no mark: the third panel stays in front.
- Pictures and computed styles in emulated forced colours, Chromium and Firefox, light and dark, strip and pill, with a count, an icon, a disabled tab, a strip that scrolls, and right to left. At rest only the selected tab has a line, or an underline, and no tab has a box. In focus one tab has the ring. Base drew a line under every tab. Firefox's emulation stayed light when asked for dark.

**Guessed.** Nothing.

**Left.**

- A fault of the plan: two tabs that name one panel *inside* the strip now freeze the page. The element writes its `hidden` twice at each pass and hears both. Base does not freeze. Outside the strip nothing changes. Seen in Chromium.
- A panel the app wrote `hidden="until-found"` keeps that value while it is not in front, where base wrote `hidden`. Find in page could then open it beside the selected one (the opening is reasoned, not seen).
- `tabs.md` says the element does not watch the panels. It does hear a panel inside the strip.
- The header of `tabs.ts` does not name `hidden`: that line is context for the 6.1 patch.
- A tab the app hides while selected stays selected, with its panel; only the tab stop moves.
- Not tried: a real Windows contrast theme, an input method, a screen reader, an installed browser.

**Repaired, after the join.** The shared panel: it shows for either tab, is named by the one in front, and `hidden` is written only when it differs, so nothing freezes inside the strip or out of it; `sweep-tabs.mjs` holds the case and goes red without the repair. The header of `tabs.ts` names `hidden`, and `places-reach.patch` with it. `tabs.md` says that a panel inside the strip is watched, that two tabs may share one, and that the script is a plain module and not an `async` one.
