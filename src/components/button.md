# Button

The native `<button>`. Its keyboard, focus and form behaviour are the platform's; the stylesheet draws it, and no script is involved.

```html
<button>Keep it</button>
```

- **A tab, a menu item, a sortable column's title and a calendar's day are buttons too,** and each is drawn by its own element. The button's rules sit in `@scope (:root, :host) to (insufferable-tabs, insufferable-menu, th[aria-sort], insufferable-calendar td)`, so they reach none of them, and no element has to undo them. The scope starts at the root of the tree the app lives in: the document's, or the host of its shadow root.
- **A count** after its name is a `<data>`: see [Count](./count.md).

Its page is [`dev/button.html`](../../dev/button.html), which links back here.

## Writes

None. The stylesheet draws the button, and nothing sets an attribute or a property on it.

## Reads

- **The variant, as its class:** outlined by default, `solid` for the main action, drawn in the ink, `color.ink`, with `color.onInk` on it: near-black with a light label in light, the reverse in dark. The accent marks what is selected, and a pressed toggle, not the main action. `plain` is for a quiet one.

  ```html
  <button class="solid">Discard</button>
  <button class="plain">Cancel</button>
  ```

- **`aria-pressed`,** which makes it a toggle button; `"true"` is pressed.
- **`disabled`, or `aria-disabled="true"`.**
- **`aria-label` with an icon inside,** which makes it an icon button: a button that holds an `<insufferable-icon>` and is named by `aria-label`, which an icon alone needs anyway, `button[aria-label]:has(> insufferable-icon)`. It is square, `ins.button.icon`: as wide as it is tall, `size.control` (34 px), with no padding. Pressed, it takes the accent as any button does: a wash, as other tools draw it, would fall under the 3:1 a state's mark wants.

  ```html
  <button class="plain" aria-label="Close"><insufferable-icon name="x"></insufferable-icon></button>
  ```

- **The platform's own states:** `:hover`, `:active`, `:focus-visible` and `:disabled`.
- **The tokens:** the group `ins.button`, in `tokens/button.tokens.json`, and nothing outside it. Each of its tokens is an alias of a role or a scale.

## Sends

Nothing of its own. A button sends what the platform's button sends: `click`; a form's submission, by its `type`; and, with `commandfor` and `command`, the command it names, to its target.

## Default

Outlined: the text colour, `color.text.1`, on the surface, `color.surface`, with an edge of `color.lineStrong` at `border.1` (1 px) and corners of `radius.1` (8 px). It is `size.control` (34 px) tall at least, as a field is, so the two sit on one line; its padding along the line is `space.3` (13 px), and an icon inside sits beside the words, `space.2` (8 px) apart. Its words are in the label style, `typography.label`, centred, on one line, and it keeps no margin.

## States

- **Under the pointer** (`:hover`), the outlined and the plain button take the fill, `color.fill`; the solid one takes the strong ink, `color.inkStrong`, a step toward the page, and a pressed one the strong accent, `color.accentStrong`. The outlined button keeps its edge; the plain one shows none.
- **Held down** (`:active`), a button goes one step on from under the pointer: the outlined and the plain one to the deep fill, `color.fillDeep`, where hover is the fill; the solid one back to the ink, `color.ink`, where hover is the strong ink; a pressed one to the deep accent, `color.accentDeep`, where hover is the strong one. A menu item and a segment do the same; links, tabs, the disclosure and the listbox's options do not.
- **A toggle button** has `aria-pressed`; pressed (`"true"`) it takes the accent's ground and the text on it, `color.accent` and `color.onAccent`, in any variant, the strong accent under the pointer and the deep one held down. The fill would be 1.06:1 against the page in light and 1.26:1 in dark, under the 3:1 a state's mark wants.
- **Disabled,** by `disabled` or `aria-disabled="true"`, it keeps its shape and loses its contrast: the disabled text, `color.text.disabled`, and nothing changes under the pointer. The outlined button stays on the surface with a light edge, `color.line`; the solid one gives up the ink for the fill, edge and ground, so it no longer reads as the way forward; the plain one stays clear.
- **Hidden,** by `hidden`, it is not drawn: the stylesheet says so itself, since the display it gives a button would outrank the platform's.
- **Pressed and disabled,** it keeps a grey ground, the deep fill, with the light edge and the disabled text, so the state still shows while nothing answers the pointer.

- **Busy** (`aria-busy="true"`): the button keeps its words, its icon and its width, and does not draw them; a ring, the spinner's own size and turn, stands over the middle (`ins.button.busy`, `ins.button.busy.ring`, the solid button's own in `ins.button.busy.ring.solid`, and a pressed toggle's in `ins.button.busy.ring.pressed`, the arc in the text on the accent). The width is the same before, during and after the work, and the words come back where they were. Where motion is reduced the ring stands still, an arc on a track. The attribute is the platform's `aria-busy`; the app sets it and takes it off, and a button that should not be pressed twice is also `aria-disabled`: busy alone does not stop a click. Words written bare in the button are hidden by their colour, which forced colours set, so there they show under the ring; words in a `span` are hidden in every mode.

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
| `ink` on `surface`, the solid button's boundary | 3 | 16.92 | 14.88 | gated |
| `onAccent` on `accent`, pressed | 4.5 | 7.89 | 8.37 | gated |
| `onAccent` on `accentStrong`, pressed, under the pointer | 4.5 | 10.71 | 10.80 | not gated |
| `onAccent` on `accentDeep`, pressed, held down | 4.5 | 13.67 | 13.41 | not gated |
| `text.1` on `surface`, the busy ring's arc | 3 | 16.92 | 14.88 | gated |
| `onInk` on `ink`, the solid button's busy arc | 3 | 16.92 | 14.88 | gated |
| `onAccent` on `accent`, a pressed toggle's busy arc | 3 | 7.89 | 8.37 | gated |
| `accent` on `surface`, the focus ring | 3 | 7.70 | 8.37 | gated, at 4.5 |

The disabled text owes nothing: WCAG exempts an inactive control.

## Without script

The same. A button is a native element drawn by a stylesheet, and an icon inside draws without script too.

## Not built

Sizes.
