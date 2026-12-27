# Forced colours: does one rule show every focus?

**The answer.** Not as written. It cures most controls but erases the tree's only ring, leaves the splitter unseen in Chromium and a busy button unseen in Firefox, and takes away the property mark and the slider's track, which until now showed only by the clear ring at rest. Naming two rings and one colour brings every focus over 100 changed pixels; a refused control with the focus still looks like one without it.

[Probe](../../probes/element-forced-colours.mjs): Chromium 153, Firefox 155 under Playwright. Emulation is not a Windows theme.

## What I saw

**observed** Pixels changed by real keyboard focus, Chromium / Firefox. *Named* is the rule plus the correction below. *Refused* is the rule with `aria-invalid`: refused and focused against refused alone. *Same* means as under the rule.

| Control | Shipped | Rule | Named | Refused |
| --- | --- | --- | --- | --- |
| link | 0 / 0 | 516 / 528 | same | 0 / 0 |
| button, solid, plain | 498 / 0 | 564 / 432 | same | 498 / 0 |
| button busy | 528 / 0 | 594 / **0** | 611 / 452 | 528 / 0 |
| button pressed | 444 / 0 | 510 / 396 | same | 444 / 0 |
| button `aria-disabled` | 486 / 0 | 552 / 424 | same | 486 / 0 |
| field | 1313 / 0 | 1379 / 1072 | same | 1313 / 0 |
| select | 720 / 0 | 786 / 576 | same | 720 / 0 |
| textarea | 1516 / 0 | 1582 / 1168 | same | 1516 / 0 |
| listbox option | 396 / 980 | 1289 / 1636 | same | 396 / 920 |
| checkbox, radio | 176 / 0 | 176 / 176 | same | 176 / 0 |
| switch | 180 / 0 | 246 / 220 | same | 180 / 0 |
| segmented | 0 / 0 | 589 / 580 | same | 589 / 580 |
| choice row | 176 / 0 | 176 / 176 | same | 176 / 0 |
| slider | 830 / 0 | 896 / 904 | same | 830 / 0 |
| summary | 0 / 0 | 912 / 912 | same | 0 / 0 |
| tab | 240 / 0 | 240 / 360 | same | 240 / 0 |
| toolbar button | 436 / 0 | 534 / 412 | same | 468 / 0 |
| menu item | 378 / 0 | 446 / 446 | same | 398 / 122 |
| chip remove | 68 / 0 | 128 / 143 | same | 68 / 0 |
| property mark | 94 / 0 | 160 / 168 | same | 94 / 0 |
| sort button | 266 / 0 | 332 / 335 | same | 266 / 0 |
| grid cell | 1285 / 1273 | same | same | 1285 / 1273 |
| grid cell with checkbox | 176 / 0 | 176 / 176 | same | 176 / 0 |
| tree row | 0 / 0 | **0 / 0** | 998 / 984 | 0 / 0 |
| tree row, selected | 51 / 44 | **21 / 20** | 963 / 948 | 21 / 20 |
| splitter | 0 / 113 | **0** / 113 | 822 / 937 | 0 / 113 |
| calendar day | 276 / 68 | 312 / 274 | same | 258 / 24 |
| pagination item | 0 / 0 | 304 / 296 | same | 0 / 0 |
| combobox field | 1313 / 0 | 1379 / 1072 | same | 1313 / 0 |
| file input | 893 / 1032 | same | same | 893 / 1032 |

- **observed** Chromium's non-zero *shipped* and *refused* figures are mostly a change of ring colour, black to very dark blue. By eye it is one ring. So a refused control cannot be told from a refused, focused one, except segmented, file input, listbox and date.
- **observed** **Vanishes at rest under the rule:** the property mark, ticked (both engines); the slider's track (both) and thumb (Chromium). Their own repairs are in [slider](./slider.md) and [properties](./properties.md) and must land with the rule or before it.
- **observed** An app's unlayered outline is untouched at rest and in focus, as is a layer the app declares after the kit's. A layer it declares *before* the kit's sheet loses: outline `none`.
- **observed** In a shadow root the rule works when adopted there with the kit's sheet. From the document it does not reach. Firefox draws its own ring on the button there, since the kit's button rules do not match.
- **observed** Ordinary colours: no pixel differs from shipped, at rest or focused, in either engine.

## Corrections

The smallest, tried as *named*, all in `ins.forced`, one file (`src/index.css`, or one it imports):

- `[role=treeitem]:focus-visible > span` added to the `:not()` list;
- `insufferable-splitter:focus-visible { outline-style: solid }`;
- `button[aria-busy=true]:focus-visible { outline-color: CanvasText }`.

Cost: every future ring drawn off the focused element must be named here. A system colour is new to the kit; the rules test reads only `src/components`, so it would fail there and pass unseen elsewhere.

- **observed** `:focus-visible > *` instead of the first line cures the tree only. **Reasoned:** it also gives a ring to any child of a focused element that has a clear one at rest.
- **Reasoned, not run:** no rule, but no clear ring at rest: 16 component stylesheets lose `outline-style: solid` at rest and gain it on focus and refusal. Changing the clear colour in the 16 token files cannot work, because the colour is forced.
- **observed** For *refused*: `:is(:user-invalid, [aria-invalid=true]):focus-visible { outline-width: 4px }`, one line, same file. It gives over 100 pixels nearly everywhere; Firefox's tab gets 68.

## What surprised me

- The clear ring is doing a second job: it is the only drawing of two controls.
- Firefox paints a forced outline in the text's colour, so a busy button's clear text makes a clear ring. [Button](./button.md)'s `color: initial` is on the spinner's box; I did not try it on the button.
- The only other ring on a child or sibling is the tree's. Segmented's is on an ancestor, which `:has()` keeps.

## What I could not settle

- What a real Windows theme paints.
- Listbox options in Firefox: focus stays on the `select`, and moving through a multiple list changed no pixel in the second option, shipped or not.
- WebKit, which forces no colour.
