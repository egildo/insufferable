# A button's label that does not fit

## The answer

The button is wrong: it should wrap. The one candidate that cured every case, `overflow-wrap: anywhere`, breaks ordinary words in short buttons. The rule below wraps the long label and leaves every short button on the dev pages its size; a forty-letter word stays for the writer, who breaks it with `&shy;`.

## The rule

Inside `button.css`'s `@scope`, tried as an override in `@layer ins.components`:

```css
button { white-space: normal; max-inline-size: 100%; flex-shrink: 0; overflow-wrap: break-word; padding-block: var(--ins-space-1) }
button > insufferable-icon { flex: none }
```

`break-word` can probably go: adding it to (b) changed no number (**reasoned** for this rule). The padding needs a token in `ins.button`; `--ins-space-1` stood in.

## What I saw

All **observed** in [the probe](../../probes/element-button-long-words.mjs), Playwright's Chromium 153, Firefox 155, WebKit 26.6.

**Today, 320 px.** A long label makes the button 322 to 392 px wide. In a 200 px box it widens the page to as much as 400. A dialog's footer scrolls sideways (up to 460 in 280), and the toolbar fails too.

| Candidate | What still fails, or what it harms |
| --- | --- |
| (a) `white-space: normal` | the long word in a footer. The icon shrinks from 21 px to as little as 8 |
| (b) and `max-inline-size: 100%` | the long word spills 24 px from its 200 px button |
| (c) and `break-word` | as (b) |
| (c) and `anywhere` | nothing overflows, but see below |
| the rule above | only the long word, in the box and the footer; with `&shy;` it fits |

**`anywhere` fails the control.** "Save" in a table on `dev/button.html` became two lines in a 40 px button, at all three widths. At 390, "Done" in `dev/table.html` and "Open" in `dev/menu.html` did the same. In my cramped rows "Speichern" broke into 4 to 9 lines.

**Icon, count, alignment.** The words are centred. Icon and count are centred on the whole block, not beside the first line. The count stands off the words by 9 to 26 px instead of 8, because the block of words is wider than its longest line.

**Busy.** A two-line button keeps its size, with the ring in the middle.

**The edge.** Without padding, two lines stand in the 34 px button with 0.4 px above and below, and three lines with none. With the padding the gap is 5 px; one line stays 34 px tall.

## Buttons that moved

423 buttons on the nine dev pages, at 1280, 390 and 320, the rule above against today:

- `dev/button.html`, the narrow box: 293 × 34 to 199 × 43. Sixteen buttons after it move down 9 px.
- `dev/toolbar.html`, "Keep the draft for the whole kitchen": 232 × 34 to 199 × 43. Sixteen after it move down 9 px.
- `dev/dialog.html`, "Close" beside a long title: from 23 px wide (at 320, also four more, from about 30) back to the square 34. This is a repair: today the title squeezes it. `flex-shrink: 0` does it (**reasoned**).

Nothing else moved by more than half a pixel.

## What surprised me

**`white-space: normal` squeezes short labels.** In a flex row beside a paragraph, "Als bezahlt markieren" went from 154 px to three lines in 87, at 390, where nothing overflowed before. `flex-shrink: 0` cures that row.

**A table cell stays exposed.** Under the rule, the same button takes two lines in Chromium and Firefox and three in WebKit. No dev page has it. The writer's cure is `white-space: nowrap` on that button (**reasoned**). In return, a cramped table that widens a 320 px page to 333 today now fits.

**The drawing** (`button.component.kdl`) needs no change: it draws the unconstrained button (**reasoned**).

**Prose to change with it:** "on one line" in `button.md` (Default), its sentence in `dev/button.html`, section `long-text`, and likely the same section of `dev/count.html`.

## What I could not settle

- A row that does not wrap, holding two long buttons, still overflows with `flex-shrink: 0` (**reasoned**, not run). A writer's own `flex: 1` overrides it.
- Whether `hyphens: auto` with `lang="de"` would spare the `&shy;`. Not tried.
- `dev/count.html` and `dev/popover.html` were not in the control. Nor enlarged text or installed browsers.
