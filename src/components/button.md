# Button

The native `<button>`, for doing something on the page or sending a form. Its keyboard, focus and form behaviour are the platform's; the stylesheet draws it, and no script is involved.

**When not.** To go somewhere, another page or a place on this one, write a [link](./link.md), which can be opened in a new tab and copied. For a yes or no, or a choice, that is only sent later, use a [checkbox or a radio button](./choice.md).

In plain HTML, with what was tried: [link, tab or radio button](https://codeberg.org/egildo/insufferable/src/branch/main/docs/recipes/link-tab-or-radio.md), [sent twice](https://codeberg.org/egildo/insufferable/src/branch/main/docs/recipes/sent-twice.md), [delete, with an undo or with a question](https://codeberg.org/egildo/insufferable/src/branch/main/docs/recipes/delete-or-undo.md) and [where a message goes](https://codeberg.org/egildo/insufferable/src/branch/main/docs/recipes/where-a-message-goes.md).

```html
<button type="button">Keep it</button>
```

- **A tab, a menu item, a sortable column's title and a calendar's day are buttons too,** and each is drawn by its own element. The button's selector leaves out every button inside `insufferable-tabs`, `insufferable-menu`, `th[aria-sort]` and `insufferable-calendar td`, so its rules reach none of them, and no element has to undo them. It does so inside a `:where()`, so it weighs what `button` weighs, in a document and in a shadow root alike.
- **Write `type="button"`** on every button that does not submit a form. Without it a button in a form submits, and one with a `command` does nothing. The samples here write it, since what is copied may land in a form.
- **A count** after its name is a `<data>`: see [Count](./count.md).

Its page is [`dev/button.html`](../../dev/button.html), which links back here.

## Writes

None. The stylesheet draws the button, and nothing sets an attribute or a property on it.

## Reads

- **The variant, as its class:** outlined by default, `solid` for the main action, drawn in the ink, `color.ink`, with `color.onInk` on it: near-black with a light label in light, the reverse in dark. The accent marks what is selected, and a pressed toggle, not the main action. `plain` is for a quiet one beside another button, in a bar or a row, or for an icon. Alone in a column of text it has nothing to be told apart from and reads as a caption, so a button that stands alone stays outlined.

  ```html
  <button type="button" class="solid">Discard</button>
  <button type="button" class="plain">Cancel</button>
  ```

- **`aria-pressed`,** which makes it a toggle button; `"true"` is pressed.
- **`disabled`, or `aria-disabled="true"`.**
- **`aria-label` with an icon inside,** which makes it an icon button: a button that holds an `<insufferable-icon>` and is named by `aria-label`, which an icon alone needs anyway, `button[aria-label]:has(> insufferable-icon)`. It is square, `ins.button.icon`: as wide as it is tall, `size.control` (34 px), with no padding, and it keeps that width in a row short of room. Pressed, it takes the accent as any button does: a wash, as other tools draw it, would fall under the 3:1 a state's mark wants.

  ```html
  <button type="button" class="plain" aria-label="Close"><insufferable-icon name="x"></insufferable-icon></button>
  ```

- **The platform's own states:** `:hover`, `:active`, `:focus-visible` and `:disabled`.
- **The tokens:** the group `ins.button`, in `tokens/button.tokens.json`, and nothing outside it. Each of its tokens is an alias of a role or a scale.

## Sends

Nothing of its own. A button sends what the platform's button sends: `click`; a form's submission, by its `type`; and, with `commandfor` and `command`, the command it names, to its target.

## Default

Outlined: the text colour, `color.text.1`, on the surface, `color.surface`, with an edge of `color.lineStrong` at `border.1` (1 px) and corners of `radius.1` (8 px). It is `size.control` (34 px) tall at least, as a field is, so the two sit on one line; its padding along the line is `space.3` (13 px), and an icon inside sits beside the words, `space.2` (8 px) apart. Its words are in the label style, `typography.label`, centred, on one line, and it keeps no margin.

**A long label** runs past a narrow box, since a button that could wrap would break short labels in every crowded table and row. The page that has the long label lets that one button wrap, and writes `&shy;` where one very long word may break. In an [empty state](./empty.md), in the footer of a [dialog](./dialog.md#default) or a drawer, and directly in the dialog or its form, they wrap by themselves.

```html
<button type="button" style="white-space: normal; max-inline-size: 100%; padding-block: var(--ins-space-1)">Save the draft and send it to the whole kitchen</button>
```

## States

- **Under the pointer** (`:hover`), the outlined and the plain button take the fill, `color.fill`; the solid one takes the strong ink, `color.inkStrong`, a step toward the page, and a pressed one the strong accent, `color.accentStrong`. The outlined button keeps its edge; the plain one shows none.
- **Held down** (`:active`), a button goes one step on from under the pointer: the outlined and the plain one to the deep fill, `color.fillDeep`, where hover is the fill; the solid one to the deep ink, `color.inkDeep`, where hover is the strong ink; a pressed one to the deep accent, `color.accentDeep`, where hover is the strong one. A menu item and a segment do the same; links, tabs, the disclosure and the listbox's options do not.
- **A toggle button** has `aria-pressed`; pressed (`"true"`) it takes the accent's ground and the text on it, `color.accent` and `color.onAccent`, in any variant, the strong accent under the pointer and the deep one held down. In forced colours, where every ground is the system's, a second edge inside the first says it. The fill would be 1.06:1 against the page in light and 1.26:1 in dark, under the 3:1 a state's mark wants.
- **Disabled,** by `disabled` or `aria-disabled="true"`, it keeps its shape and loses its contrast: the disabled text, `color.text.disabled`, and nothing changes under the pointer. The outlined button stays on the surface with a light edge, `color.line`; the solid one gives up the ink for the fill, edge and ground, so it no longer reads as the way forward; the plain one stays clear.
- **Hidden,** by `hidden`, it is not drawn: the stylesheet says so itself, since the display it gives a button would outrank the platform's.
- **Pressed and disabled,** it keeps a grey ground, the deep fill, with the light edge and the disabled text, so the state still shows while nothing answers the pointer.
- **In forced colours** the browser greys a button with `disabled`, and the stylesheet gives one with `aria-disabled="true"` the same system colour, `GrayText`, on its words and its edge. A tab, a menu item, a sortable column's title, a calendar's day and the pagination's links are not greyed by this rule; the pagination's buttons are. A button that is busy as well shows only the ring.

- **Busy** (`aria-busy="true"`): the button keeps its words, its icon and its width, and does not draw them; a ring, the spinner's own size and turn, stands over the middle (`ins.button.busy`, `ins.button.busy.ring`, the solid button's own in `ins.button.busy.ring.solid`, and a pressed toggle's in `ins.button.busy.ring.pressed`, the arc in the text on the accent). The width is the same before, during and after the work, and the words come back where they were. Where motion is reduced the ring stands still, an arc on a track. The attribute is the platform's `aria-busy`; the app sets it and takes it off. It does not stop a click: the app's handler returns at once when the work has already begun. Do not add `aria-disabled` for that: it stops nothing, and it greys the ring. While it waits the button keeps its name. In forced colours the ring has a side missing, so that it is seen to turn; there, words written bare in the button show under it, in Chrome always and in Firefox while the button has the focus, since they are hidden by their colour; words in a `span` do not.
- **A form's `reset()`** gives back the fields and leaves `aria-pressed`, `aria-busy` and `aria-disabled` as they are: they are the app's.

## Keyboard

The platform's. Tab reaches it, and Enter or Space presses it. A button that is `disabled` leaves the tab order and answers nothing; one with `aria-disabled="true"` stays in the tab order and still sends `click`, which the app ignores.

## Focus

From the keyboard (`:focus-visible`) the ring is drawn round the button, outside its edge: an outline of `ring.width` (2 px) in `ring.color`, the accent, `ring.outset` (2 px) away. The outline is always there and clear at rest, so focus changes only its colour and nothing moves. A click with the pointer draws no ring.

## Right to left

Nothing of its own. Its padding and its gap are logical, so an icon and the words keep their order in the reading direction; the button mirrors nothing.

## Contrast

The pairs it forms, in light and in dark, as measured on the hex values of the built stylesheet with `contrast` from `src/color.ts`. Those marked as gated are in the contrast gate, `src/color.ts`, which refuses a theme that breaks them.

| Pair | Owes | Light | Dark | |
|---|---|---|---|---|
| `text.1` on `surface`, at rest | 4.5 | 16.92 | 14.88 | gated |
| `text.1` on `fill`, under the pointer | 4.5 | 15.93 | 11.81 | gated |
| `text.1` on `fillDeep`, held down | 4.5 | 13.17 | 8.85 | gated |
| `lineStrong` on `surface`, the outlined edge | 3 | 3.49 | 4.84 | gated |
| `onInk` on `ink`, the solid button | 4.5 | 16.92 | 14.88 | gated |
| `onInk` on `inkStrong`, the solid button under the pointer | 4.5 | 10.07 | 11.05 | gated |
| `onInk` on `inkDeep`, the solid button held down | 4.5 | 7.13 | 8.86 | gated |
| `ink` on `surface`, the solid button's boundary | 3 | 16.92 | 14.88 | gated |
| `onAccent` on `accent`, pressed | 4.5 | 7.89 | 8.37 | gated |
| `onAccent` on `accentStrong`, pressed, under the pointer | 4.5 | 10.71 | 10.80 | gated |
| `onAccent` on `accentDeep`, pressed, held down | 4.5 | 13.67 | 13.41 | gated |
| `text.1` on `surface`, the busy ring's arc | 3 | 16.92 | 14.88 | gated, at 4.5 |
| `onInk` on `ink`, the solid button's busy arc | 3 | 16.92 | 14.88 | gated, at 4.5 |
| `onAccent` on `accent`, a pressed toggle's busy arc | 3 | 7.89 | 8.37 | gated, at 4.5 |
| `accent` on `surface`, the focus ring | 3 | 7.70 | 8.37 | gated, at 4.5 |

The disabled text owes nothing: WCAG exempts an inactive control.

## Without script

The same. A button is a native element drawn by a stylesheet, and an icon inside draws without script too.

## Not built

Sizes.
