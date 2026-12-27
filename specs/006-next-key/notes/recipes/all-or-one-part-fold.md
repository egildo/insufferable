# One fold, followed by a link and printed

## The answer

Put the `id` on something inside the content, give that element a `scroll-margin-block-start` taller than the summary, and add one print rule. The traps are silent: an `id` on the `details`, `summary` or its heading opens nothing; a correct one leaves the title above the window; paper drops closed words.

## The smallest correct fold

```html
<style>
  #es { scroll-margin-block-start: 8rem }
  @media print { details::details-content { content-visibility: visible } }
</style>
<details>
  <summary>Spain</summary>
  <div id="es"><p>Dulce de membrillo.</p></div>
</details>
```

Markup and margin ran in the [fold probe](../../probes/recipe-all-or-one-part-fold.mjs), the print rule in the [paper probe](../../probes/recipe-all-or-one-part-fold-paper.mjs).

## What I saw

**Observed** in Chromium 153, Firefox 155 and WebKit 26.6 under Playwright, with the kit's stylesheet, unless marked.

| `id` on | Opens, in page | Opens, afresh | Title in view, in page | Title in view, afresh |
| --- | --- | --- | --- | --- |
| `details` | no | no | yes | yes |
| `summary` | no | no | yes | yes |
| heading in `summary` | no | no | no | no |
| wrapper of the content | yes | yes | no | no |
| first paragraph | yes | yes | no | no |

- The margin must cover the distance from the fold's top to the target: 47 px with a one-line title, 63 px when it wrapped at 320 px. `3rem` failed the second; `8rem` passed both. It depends on the title's lines, type size and padding.
- The same link, followed again after closing by hand, opens the fold again.
- Tab after the link: with the `id` inside, the link in the passage takes focus. On the `summary`, focus goes past the group. On the `details`, Chromium goes to that summary and Firefox past the group. WebKit skips plain links, so these used `tabindex="0"`.
- Nested folds both open. With one `name`, the outer opens, the inner stays closed and the page does not scroll. **Read:** HTML [forbids this nesting](https://html.spec.whatwg.org/multipage/interactive-elements.html#the-details-element).
- Named group, link from the middle of the first passage: the first closes and the target is in the window, the title 48 px above it unless the margin is set.
- Pressing the next summary moves it up by the height that closes. It leaves a 700 px window when that height exceeds its distance from the top. Three lines (151 px): leaves if pressed at 100, stays at 350 and 650. 1,200 px: leaves from all three.

| On paper | Closed, nested, grouped, long folds | The screen afterwards | Needs |
| --- | --- | --- | --- |
| Neither | words missing | unchanged | nothing |
| Print rule, both declarations or `content-visibility` alone | all printed | unchanged | `::details-content` |
| Print rule, `display: block` alone | words missing | unchanged | not enough |
| Script, plain | all but the group's open fold | that fold stays closed | script |
| Script, names taken off while printing | all printed | restored | script |

- Paper here means print media in three engines, plus a PDF in Chromium.
- Chromium's `page.pdf()` sent `beforeprint` and `afterprint` by itself.
- The PDF with the print rule: chevrons still say closed. A closed fold has no bottom padding, so bare text ends 4 to 5 px from the edge; a paragraph keeps about 20 px. A fold longer than a page breaks between lines, and its title is not repeated.
- A quiz: with the print rule in `@layer app`, an unlayered `@media print { #answers::details-content { content-visibility: hidden } }` kept that fold's words off paper, even when the reader had opened it. Its title and empty box remain.

## What surprised me

- `content-visibility: visible` alone is enough; the earlier two-declaration rule is one too many.
- A short passage does not make the shared `name` free near the top of the window.
- The plain print script, the obvious one to write, loses the words the reader had open.

## What I could not settle

- Paper from installed Firefox and Safari, and Chrome's print dialog: needs printing by hand.
- Tab in installed Safari, with its own link setting.
- Browsers without `::details-content`: not tried.
