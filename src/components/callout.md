# Callout

A note set apart from the text around it, such as a warning or what went wrong: `<div role="note">`, or `role="alert"` for one that must interrupt. There is no native element for it: `<aside>` is a landmark, too heavy for a note in the flow.

**When not.** For news that loses nothing if it is missed, such as “Saved”, write a line in a `role="status"` beside the button, or a [toast](./toast.md) where the button is out of view. For a question that stops everything until it is answered, use a [dialog](./dialog.md).

In plain HTML, with what was tried: [sent twice](https://codeberg.org/egildo/insufferable/src/branch/main/docs/recipes/sent-twice.md), [where a message goes](https://codeberg.org/egildo/insufferable/src/branch/main/docs/recipes/where-a-message-goes.md) and [refused by the server](https://codeberg.org/egildo/insufferable/src/branch/main/docs/recipes/refused-by-the-server.md).

```html
<div role="note"><p>A quince is too hard to eat raw.</p></div>
```

- **It holds any flow content,** paragraphs, lists, an icon, a link; its first and last child sit flush with its edges.
- **Its words say its kind.** Without colour, in forced colours or in grey, the three kinds are one drawing: write "Not saved: the notebook is full", not "The notebook is full". Where several must be told apart at a glance, begin with an empty [status](./status.md) mark, whose shape remains: `<p><small class="status danger"></small> Not saved: the notebook is full.</p>`.
- **The warning is drawn in two places,** and each says it in words and not in colour alone: the callout, whose bar is `color.warn` and whose words say what changed and to what; and the log's line, whose status draws a triangle as well as the amber. The composition section of the page draws the two together. In grey the callout is told from a plain one by its words, and the log line by its triangle.

Its page is [`dev/callout.html`](../../dev/callout.html), which links back here.

## Writes

None.

## Reads

- **Its role:** `role="note"` for a note that is part of the page; `role="alert"` for one that appears after an action and must interrupt.
- **The variant, as its class:** the accent by default; `warn` for what should be heeded before going on; `danger` for what has gone wrong or will be lost.

  ```html
  <div role="note" class="warn"><p>Ripen them apart.</p></div>
  <div role="alert" class="danger"><p>The recipe has no title.</p></div>
  ```

- **The tokens:** the group `ins.callout`, in `tokens/callout.tokens.json`, with its variants `ins.callout.warn` and `ins.callout.danger`, and nothing outside it.

## Sends

Nothing. What it does for an app is arrive, stay and leave.

- **It arrives whole.** The platform announces an alert when it is added to the page, so an app adds a `role="alert"` callout, with its words, after the action it answers. One already in the page as it loads is not announced. Do not leave an empty one waiting: it is drawn, a tinted box with nothing in it.
- **It interrupts.** For news that can wait its turn, put a note into a `role="status"` that has been in the page, empty, from the start. The status draws nothing of its own, though in a flex or grid column with a gap it still takes one gap. In a [property row](./properties.md) this does not hold: there the notice must be the row's own child.

  ```html
  <div role="status"></div>
  <!-- the app puts one in: -->
  <div role="note" class="warn"><p>11 of 12 printed. Did not print: 7.</p></div>
  ```

- **It stays beside its subject,** the button that was pressed or the field that changed. If it lands out of view, the app scrolls to it.
- **It leaves when its reason ends:** the save that succeeds, the choice that is made. The app takes it out, and if the focus was inside, first moves it to what the callout spoke of. No clock does, and it needs no close button. [A conflict in a property row](./properties.md#a-value-changed-elsewhere) stays after the choice, until the save, so that the choice can be changed.

## Default

A ground tinted with the accent, `color.accentTint`, and a bar at the start in the accent, `color.accent`, at `border.2` (2 px), so that it is seen as aside from the text and still read as part of the page. Its text is `color.text.1`, its padding `space.3` (13 px) all round.

## States

None of its own. `class="warn"` takes the warning's tint, `color.warnTint`, and a bar in `color.warn`; `class="danger"` the danger's tint, `color.dangerTint`, and a bar in `color.danger`. The tints are pale in light, `blue.25`, `amber.25` and `red.25`, so that every text and link on them keeps 4.5:1; in dark the warning's is `amber.900`.

## Keyboard

None. A callout is not a control; the links inside it are reached as any link.

## Focus

None of its own.

## Right to left

Nothing of its own. The bar is at the start, on the right, and the padding is logical.

## Contrast

The pairs it forms, in light and in dark, measured on the hex values of the built stylesheet with `contrast` from `src/color.ts`. Those marked as gated are in the contrast gate, `src/color.ts`, which refuses a theme that breaks them; every pair here is. Every text and link on a tint keeps 4.5:1; the bar carries the kind, so it owes 3:1 as a mark that means something, and the accent's holds 4.5 since it is also the colour of a link.

| Pair | Owes | Light | Dark | |
|---|---|---|---|---|
| `text.1` on `accentTint`, its text | 4.5 | 16.35 | 14.20 | gated |
| `accent` on `accentTint`, a link and the bar | 4.5 | 7.44 | 7.99 | gated |
| `accentStrong` on `accentTint`, a link under the pointer | 4.5 | 10.09 | 10.31 | gated |
| `text.1` on `warnTint` | 4.5 | 16.35 | 14.04 | gated |
| `accent` on `warnTint`, a link | 4.5 | 7.44 | 7.90 | gated |
| `accentStrong` on `warnTint`, a link under the pointer | 4.5 | 10.09 | 10.19 | gated |
| `warn` on `warnTint`, the bar | 3 | 4.91 | 6.03 | gated |
| `text.1` on `dangerTint` | 4.5 | 16.32 | 13.60 | gated |
| `accent` on `dangerTint`, a link | 4.5 | 7.42 | 7.65 | gated |
| `accentStrong` on `dangerTint`, a link under the pointer | 4.5 | 10.07 | 9.87 | gated |
| `danger` on `dangerTint`, the bar | 3 | 5.41 | 6.57 | gated |

## Without script

The same. A callout is drawn by its role; only an alert's announcement needs it to be added after the page has loaded.

## Not built

A callout that closes; a title line of its own.
