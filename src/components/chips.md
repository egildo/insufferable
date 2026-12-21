# Chips

A list of removable values: `<ul class="chips">`, each item its text and a button that removes it.

```html
<ul class="chips" id="declarations" aria-label="Declarations">
  <li><code>hyphens: none</code>
    <button commandfor="declarations" command="--remove" value="hyphens"
            aria-label="Remove hyphens: none"><insufferable-icon name="x"></insufferable-icon></button></li>
</ul>
```

- **It is a list,** so it is announced with its count, and each value with its place.
- **Each button is named by what it removes,** in `aria-label`, since every one draws the same ×. The removal is said by the button, its shape and its name, and not by colour: in grey it still reads as a cross in a circle at the chip's end, and a screen reader hears "Remove hyphens: none". Its target is the circle of `size.icon` (21 px), clear of every other target in the list, which meets the target-size success criterion of WCAG 2.2 (2.5.8) by its spacing.
- **A chip that does not fit wraps within the list,** between chips, and a list in a card or a pane wraps above the card's lower rule, since the card pads it (`ins.card`).
- **No default and no script.** A list that removed its own items would hold state the app owns, and nothing in it needs a keyboard of its own: the buttons are in the tab order.

Its page is [`dev/chips.html`](../../dev/chips.html), which links back here.

## Writes

None.

## Reads

- **`ul` with the class `chips`,** its `li` items, and the `button` at the end of each: its `commandfor`, `command`, `value` and `aria-label`, which are the platform's.
- **No variant.** A value is plain words or code, in one look.
- **The platform's own states,** on the remove button: `:hover`, `:active` and `:focus-visible`.
- **The tokens:** the group `ins.chips`, in `tokens/chips.tokens.json`, with its parts `ins.chips.chip` and `ins.chips.chip.remove`, and nothing outside it.

## Sends

The command `--remove`, from each button to the list (`commandfor` its id), with the value in the button's `value`. The app, hearing it at the root, removes the value, and moves the focus to the next button or the one before, since the one that had it is gone.

## Default

The chips in a row that wraps, `space.1` (5 px) apart, with no bullets and no margin. A chip is a pill, `radius.round`, on the fill, `color.fill`, with a light edge, `color.line` at `border.1` (1 px), its text in `color.text.1` in the small style, `typography.small`, padded `space.3` (13 px) at the start and `space.1` (5 px) at the end, the text and the button `space.1` (5 px) apart. The remove button is a circle the size of the icon, `size.icon` (21 px), clear, its icon in the secondary text, `color.text.2`.

## States

- **Under the pointer** (`:hover`), the remove button shows the deep fill, `color.fillDeep`, under its icon, and the icon takes the primary text, `color.text.1`.
- **Held down** (`:active`), the circle keeps the deep fill, `color.fillDeep`, the ground a neutral control takes when pressed, so it looks as it does under the pointer. It does not take the strong line's grey, `color.lineStrong`: that is an edge, and on it the focus ring of a button pressed from the keyboard fell to 1.47:1 in light and 1.20:1 in dark.

## Keyboard

The platform's. Tab reaches each remove button, and Enter or Space sends its command.

## Focus

From the keyboard (`:focus-visible`) the remove button is ringed inside its edge, since the chip is small: an outline of `ring.width` (2 px) in `ring.color`, the accent, at `ring.inset` (-2 px). The outline is always there and clear at rest, so focus changes only its colour.

## Right to left

Nothing of its own. The padding is logical, so the button stays at the chip's end, on the left, and the row wraps from the right.

## Contrast

The pairs it forms, in light and in dark, measured on the hex values of the built stylesheet with `contrast` from `src/color.ts`. Those marked as gated are in the contrast gate, `src/color.ts`, which refuses a theme that breaks them; every pair here is.

| Pair | Owes | Light | Dark | |
|---|---|---|---|---|
| `text.1` on `fill`, the value | 4.5 | 15.93 | 11.81 | gated |
| `text.2` on `fill`, the remove icon | 3 | 4.67 | 5.34 | gated, at 4.5 |
| `text.1` on `fillDeep`, the icon under the pointer and held down | 3 | 13.17 | 8.85 | gated, at 4.5 |
| `accent` on `fill`, the focus ring | 3 | 7.25 | 6.64 | gated, at 4.5 |
| `accent` on `fillDeep`, the focus ring under the pointer and held down | 3 | 5.99 | 4.98 | gated |

The chip's edge, `line` on `fill`, owes nothing: the fill, and the button's icon, say where the chip is.

## Without script

The same to see. The buttons still send `--remove`, but nothing removes a value until the app answers.

## Not built

A chip that is itself a choice, a chip list the keyboard moves through with the arrows.
