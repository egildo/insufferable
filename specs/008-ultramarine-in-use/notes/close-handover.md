# Phase 5, at its close

Written on 2 January 2027. [The phase's page](../README.md) says what was done; this says what the next session needs.

## Where it stands

- Eleven faults mended and ten refinements accepted and built, with their tokens, sheets, documents, drawings and tests. [The rulings](../../../decisions.md#ultramarine-in-use-ten-rulings) are dated 1 January 2027.
- Nothing is released. The version is still 0.5.5, and the changelog's *Unreleased* part says what an app will see.
- The FigCraft library was not synced: the plan was run dry only, and real syncs wait for `@toghen/figma` to be raised.

## The checks that stay

Run after `pnpm build`, one engine to a process: `ENGINES=chromium SLOTS=4 node <probe>`.

| Probe | What it holds |
|---|---|
| [`mends.mjs`](../probes/mends.mjs) | The eleven mends |
| [`accepted.mjs`](../probes/accepted.mjs) | The ten refinements, by their numbers |
| [`attacked.mjs`](../probes/attacked.mjs) | What the checkers broke in the ten, and in the mends of the ten |
| [`phone-dialogs.mjs`](../probes/phone-dialogs.mjs) | A dialog and a drawer on a phone, at 100% and 200% text |
| [`views.mjs`](../probes/views.mjs) | Takes the same views again, for a folder beside [`before`](../before/) and [`after`](../after/) |

Each was seen to fail on the kit before its mend.

## What it taught

- **A repair is new code.** The four checkers broke the ten in eleven places. Two more then broke the mends in four, one of them worse than what it mended, and a third pair found three things left.
- **Measure ink and not width.** The stand-in font had passed every measure of width while some letters were drawn as nothing. The cause was one cut-down font file in a personal folder, and it took three disappearances to look for it.
- **Look at the picture.** The first cure for the codes in a right-to-left tree passed its check in two engines and was wrong in both.
- **A page by a stranger finds what no probe asks.** The plain note that reads as a danger under a wine red had been noted before and left; seen on a working page it was plainly wrong.

## Open, for Egildo

1. The file button drawn as the others are. Both of the stranger's pages asked for it.
2. A long name in a row that breaks anywhere, without crushing a wide table.
3. A word when an element's own name is used under a prefix.

The first thing both pages asked for, less room round a dialog's words on a phone, was [mended](../README.md#dialogs-on-a-phone) after the phase was pushed. These are described, with what was measured, in [the second page's notes](./second-page.md#what-it-asks-of-the-kit).

## Not checked by anybody

A real phone and a finger, a printer, Windows and Linux, an installed Safari, any screen reader, and the stand-in on a computer with neither Helvetica nor Arial. WebKit is the build Playwright brings.
