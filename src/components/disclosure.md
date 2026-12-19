# Disclosure

The native `<details>` and its `<summary>`: a line that opens to show what it holds. There is no custom element and no command; the platform opens and closes it.

```html
<details>
  <summary>What is a quince?</summary>
  A hard, fragrant fruit, eaten cooked.
</details>
```

- **The platform does the rest:** it opens and closes the details on a click, Enter or Space, works without script, and keeps at most one open in a group that shares a `name`.
- **The selectors are the element names,** `details` and `details > summary`, as every native element is styled, in the components layer, so an app's own unlayered rules win over them.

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

Closed, the summary alone, in an edge of `color.line` at `border.1` (1 px) with corners of `radius.1` (8 px), padded `space.3` (13 px) along the line and `space.0` (0 px) below. The summary is in the label style, `typography.label`, in the text colour, `color.text.1`, padded `space.2` (8 px) above and below, after the platform's marker.

## States

- **Under the pointer** (`:hover`), the summary takes the accent, `color.accent`, as a link does, to show that it opens.
- **Open** (`[open]`), it shows what it holds and keeps `space.3` (13 px) below it, so that its edge does not touch the text.

## Keyboard

The platform's. Tab reaches the summary, and Enter or Space opens and closes the details.

## Focus

From the keyboard (`:focus-visible`) the ring is drawn inside the summary: an outline of `ring.width` (2 px) in `ring.color`, the accent, at `ring.inset` (-2 px), since the details' edge would cut one drawn outside. The outline is always there and clear at rest, so focus changes only its colour.

## Right to left

Nothing of its own. The padding is logical, and the platform puts the marker at the start of the line, on the right.

## Contrast

The pairs it forms, in light and in dark, measured on the hex values of the built stylesheet with `contrast` from `src/color.ts`. Those marked as gated are in the contrast gate, `src/color.ts`, which refuses a theme that breaks them.

| Pair | Owes | Light | Dark | |
|---|---|---|---|---|
| `text.1` on `surface`, the summary and what it holds | 4.5 | 16.92 | 14.88 | gated |
| `accent` on `surface`, the summary under the pointer | 4.5 | 5.15 | 5.81 | gated |
| `accent` on `surface`, the focus ring | 3 | 5.15 | 5.81 | gated, at 4.5 |

The edge, `line` on `surface` (1.28 in light, 1.68 in dark), owes nothing: the summary's words, and not the edge, say where the control is.

## Without script

The same. The details is native and needs no script to open, close or keep a group to at most one open.

## Not built

An opening that is animated; arrow keys that move between the summaries of a group.
