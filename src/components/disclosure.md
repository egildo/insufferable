# Disclosure

The native `<details>` and its `<summary>`: a line that opens to show what it holds, for a part that only some readers want. It is plain HTML: the browser opens and closes it.

**When not.** For what most people read, or compare: show it all, under headings (`<h2>`). Views of a tool, of which nobody wants two at once or a link to one, are [tabs](./tabs.md). A list of commands behind a button is a [menu](./menu.md).

In plain HTML, with what was tried: [tabs, folds or headings](https://codeberg.org/egildo/insufferable/src/branch/main/docs/recipes/tabs-folds-or-headings.md), [filters beside a list](https://codeberg.org/egildo/insufferable/src/branch/main/docs/recipes/filters-beside-a-list.md) and [help beside a field](https://codeberg.org/egildo/insufferable/src/branch/main/docs/recipes/help-beside-a-field.md).

```html
<details>
  <summary>What is a quince?</summary>
  A hard, fragrant fruit, eaten cooked.
</details>
```

- **The platform does the rest:** it opens and closes the details on a click, Enter or Space, works without script, and keeps at most one open in a group that shares a `name`.
- **The selectors are the element names,** `details` and `details > summary`, as every native element is styled, in the components layer, so an app's own unlayered rules win over them.
- **A link into it opens it,** when the `id` is on something after the `summary`. On the details, the summary or a heading in the summary, the link arrives and opens nothing. Put it on the first thing after the summary, or near it: farther in, the passage is in view and the summary is not.
- **A shared `name` closes what somebody was reading.** Give it only where two are never wanted together.
- **What a field needs is not kept in it.** A description read from inside a closed details may be lost, and a required field in one stops the form with no sign. Keep both outside, or open the details when the form is refused:

  ```js
  form.addEventListener('invalid', ({ target }) => {
    for (let fold = target.closest('details'); fold; fold = fold.parentElement.closest('details')) fold.open = true;
    target.offsetHeight; // WebKit gives the field the focus only once the open details has been laid out
  }, true);
  ```

Its page is [`dev/disclosure.html`](../../dev/disclosure.html), which links back here.

## Writes

None. The platform sets `open` as the details opens and closes; the stylesheet only reads it.

## Reads

- **`open`,** the platform's own attribute, which the details' `open` part reads.
- **`name`,** the platform's: details that share one make an exclusive group, and the platform keeps at most one of them open: opening one closes the others, and the reader may close them all.
- **No class.** It has one look.
- **The platform's own states:** `:hover` and `:focus-visible` on the summary.
- **The tokens:** the group `ins.disclosure`, in `tokens/disclosure.tokens.json`, and nothing outside it.

## Sends

The platform's `toggle`, on the details, after each change. It does not bubble; one listener at the root, in the capture phase, hears every one, as it hears commands. It fires after the change and cannot be cancelled: whether a details is open is the platform's state.

## Default

Closed, the summary alone, in an edge of `color.line` at `border.1` (1 px) with corners of `radius.1` (8 px), padded `space.3` (13 px) along the line and `space.0` (0 px) below. The summary is in the label style, `typography.label`, in the text colour, `color.text.1`, padded `space.2` (8 px) above and below. It is a row: a chevron, `size.dot` (8 px) square with edges of `border.2` (2 px), drawn by the stylesheet from two edges of a square turned to a corner, in the summary's own colour, and `space.2` (8 px) after it the words. The platform's marker is taken off: it hangs in the line and sends a wrapped second line back under itself, and its size is the browser's. The chevron is level with the first line of the summary, so a summary that wraps keeps its words in one column beside it.

## States

- **Under the pointer** (`:hover`), the summary takes the accent, `color.accent`, as a link does, to show that it opens; the chevron takes it too.
- **Grouped.** A details that follows another lies over its edge by `border.1` (1 px), by a negative margin, so that two that touch show one rule and not two; one that is set apart, by a gap or by anything between them, is not pulled out of its place by more than that pixel. A details inside another keeps its own edge, inside the outer one's padding, so no two rules meet. Opening one moves nothing sideways in itself: if the page then needs a scrollbar, the page's width changes by the bar's, and the app avoids that by reserving the gutter on the root, `scrollbar-gutter: stable`.
- **Closed,** the chevron points at the line's end; **open,** down. Right to left the same square turns the other way, since its edges are on the other side, and the chevron points at the left.
- **Linked to,** what the link names stops short of the top of the window, so that a summary just above it stays in view. Under a header that stays in place, give the box that scrolls a `scroll-padding`, which adds to this room; a `scroll-margin` of the app's own replaces it.
- **On paper** a closed details is printed open, with the room below that an open one has, since nobody can press a sheet of paper. The chevron still points as closed. To print one as it stands, as with the answers to a quiz, the app writes `@media print { .answers:not([open])::details-content { display: none } }`.
- **Open** (`[open]`), it shows what it holds and keeps `space.3` (13 px) below it, so that its edge does not touch the text.

## Keyboard

The platform's. Tab reaches the summary, and Enter or Space opens and closes the details.

## Focus

From the keyboard (`:focus-visible`) the ring is drawn inside the summary: an outline of `ring.width` (2 px) in `ring.color`, the accent, at `ring.inset` (-2 px), since the details' edge would cut one drawn outside. The outline is always there and clear at rest, so focus changes only its colour.

## Right to left

Nothing of its own. The padding is logical, the chevron is at the start of the line, on the right, and points at the left when closed.

## Contrast

The pairs it forms, in light and in dark, measured on the hex values of the built stylesheet with `contrast` from `src/color.ts`. Those marked as gated are in the contrast gate, `src/color.ts`, which refuses a theme that breaks them.

| Pair | Owes | Light | Dark | |
|---|---|---|---|---|
| `text.1` on `surface`, the summary and what it holds | 4.5 | 16.92 | 14.88 | gated |
| `accent` on `surface`, the summary under the pointer | 4.5 | 7.70 | 8.37 | gated |
| `accent` on `surface`, the focus ring | 3 | 7.70 | 8.37 | gated, at 4.5 |

The edge, `line` on `surface` (1.28 in light, 1.68 in dark), owes nothing: the summary's words, and not the edge, say where the control is.

## Without script

The same. The details is native and needs no script to open, close or keep a group to at most one open.

## Not built

An opening that is animated; arrow keys that move between the summaries of a group.
