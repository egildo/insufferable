# Disclosure: the two rules inside the kit

## The answer

Both rules hold in the kit's layer and are worth having, with a third line so a fold printed closed keeps room below. But an app's own `:target` margin replaces the kit's, and a long closed fold costs paper on a document page.

```css
details :target { scroll-margin-block-start: 8rem; }
@media print {
  details::details-content { content-visibility: visible; }
  details:not([open]) { padding-block-end: t(insufferable.ins.disclosure.open.paddingBlockEnd); }
}
```

## What I saw

[element-disclosure.mjs](../../probes/element-disclosure.mjs), in Playwright's Chromium 153, Firefox 155 and WebKit 26.6.

**Paper**

- observed: without the rule only the open fold prints. With it ordinary, nested, grouped and touching folds all print; the screen does not change.
- observed: an unlayered `.answers::details-content { content-visibility: hidden }` keeps that one closed.
- observed (Chromium): below the last line a fold printed closed leaves 21 px for a paragraph, 5 for bare text; an open one 34 and 18. Bare text is cramped. The third line makes them equal.
- observed (Chromium PDF): six short folds and one of 300 rows go from 1 page to **14**. The same folds in a shell one window high stay at 1 page.
- read: neither tool has a print stylesheet. Both fix the shell at one window's height ([pick.html](../../../../../practical-pig/app/pick.html) lines 57-58, tabularius `page.css`), so (reasoned) they print about one window.
- reasoned: the tools' nuisance is what moves within that window. In the clash pane, "Not checked", "Excluded" and "Declared crossing" sit above the results ([line 2434 on](../../../../../practical-pig/app/pick.html)). Printed open, they push the results off the sheet. A closed specification in Check holds up to 200 elements and pushes the next ones off. Tabularius's log is capped at `40dvh`.

**The linked passage**

| Case | Room needed | No rule | `8rem` | `4lh` |
| --- | --- | --- | --- | --- |
| one line | 48 px | title cut | seen | seen |
| three lines, 320 px | 63 | cut | seen | seen |
| root 200% | 95 | cut | seen | seen |
| root 200%, long title, 320 px | 220 | cut | seen (256) | **cut** (192) |
| pane 300 px | 48 | cut | seen | seen |
| pane 250 px, root 200% | 95 | passage seen, title not | **passage pushed out** | both seen |

- observed: a target far down a long open fold lands 128 px below the top, with earlier lines above. No harm in a full window.
- observed: under a sticky header, an app's `:target { scroll-margin-block-start: 4rem }` beats the kit's rule, and the title stays under the header. With `scroll-padding-block-start: 4rem` on the root instead, the two add and the title shows.
- reasoned: `4lh` follows the passage's line height, not the title's. `6lh` passed every title but asks more of a small pane. Keep `8rem`.
- observed: with both rules written into a copy of `disclosure.css`, `pnpm build` writes them inside the layer and all 108 tests pass. So both pass as written.
- read: [rules.test.ts](../../../../test/rules.test.ts) does not check lengths, and [specs.md](../../../../specs.md) bars literals from element tokens only.

**A required field in a closed fold**

- observed: not sent, fold closed, focus not on the field, in all three. With the fold open the field takes the focus.
- observed: this line opens the fold and brings the focus, by Save and by Enter, one or two fields, folds in folds:

```js
form.addEventListener('invalid', (e) => {
  for (let d = e.target.closest('details'); d; d = d.parentElement.closest('details')) d.open = true
  e.target.offsetHeight // WebKit focuses only once layout has seen the fold open
}, true)
```

- observed: without the last line WebKit opens the fold and focuses nothing.
- observed: with two required fields in folds sharing a `name`, the second ends up open and focused.
- unknown: whether the browser's message bubble appears. Submit the form in installed browsers.

**The document's claims**

- observed earlier: an `id` on the `details` opens nothing; inside, after the `summary`, it opens ([recipe-all-or-one-part-fold.mjs](../../probes/recipe-all-or-one-part-fold.mjs)).
- observed earlier, Chromium only: a description pointing at a paragraph inside a closed `details` was empty ([explain-while-i-type-built.md](../recipes/explain-while-i-type-built.md)).

## What surprised me

- Opening only the first invalid field's fold, the tidier idea, leaves WebKit with no focus when a second is still folded.

## What I could not settle

- A real printer, and installed browsers' printing.
- Whether the author wants `8rem` as a literal or as a token.
- The printed chevron still points as closed.
