# Chips

A list of removable values, such as the labels somebody has added: `<ul class="chips">`, each item its text and a button that removes it.

**When not.** For a word beside a name that stays, such as its kind, use a [tag](./tag.md). For choices that are turned on and off, such as the filters of a list, use [checkboxes](./choice.md): a chip only goes away.

In plain HTML, with what was tried: [where the focus goes after something is removed](https://codeberg.org/egildo/insufferable/src/branch/main/docs/recipes/focus-after-removal.md) and [suggestions in a text field](https://codeberg.org/egildo/insufferable/src/branch/main/docs/recipes/suggestions.md).

```html
<ul class="chips" id="declarations" aria-label="Declarations">
  <li><code>hyphens: none</code>
    <button type="button" commandfor="declarations" command="--remove" value="hyphens"
            aria-label="Remove hyphens: none"><insufferable-icon name="x"></insufferable-icon></button></li>
</ul>
```

- **It is a list,** and Chromium counts its items. WebKit keeps a list without bullets as a list only inside a `<nav>` or with `role="list"`: write the role where the number matters. No screen reader has been heard on either.
- **Each button is named by what it removes,** in `aria-label`, since every one draws the same ×. The removal is said by the button, its shape and its name, and not by colour: in grey it still reads as a cross in a circle at the chip's end, and a screen reader hears "Remove hyphens: none". Its target is the circle of `size.icon` (21 px), clear of every other target in the list, which meets the target-size success criterion of WCAG 2.2 (2.5.8) by its spacing.
- **A value that may be long** stands in one `<code>` or `<span>`, all of it, and breaks inside its chip wherever it must: `<li><span><code>font-family:</code> <code>Georgia, serif</code></span> …`. Side by side in the chip, two parts keep their words whole, and one with nowhere to break runs out and takes the button with it. So does bare text: a path or an address goes in a `<code>` or a `<span>`.
- **The box round the list may grow to the longest word instead.** In the page, in a pane, and as the child of a card, an empty state or a dialog, it does not. A flex row, a grid of the page's own, a wrapper inside one of those three, a `<fieldset>` and a table cell do, and there the page sets the limit: `min-inline-size: 0` on the list in the grid, on the wrapper and on the fieldset, a `min-inline-size` of its own on the list in the row, `table-layout: fixed` and a width on the table.
- **A chip that does not fit wraps within the list,** between chips, and a list in a card or a pane wraps above the card's lower rule, since the card pads it (`ins.card`).
- **A button that cannot remove just now** has `aria-disabled="true"`, or `disabled`, and is drawn faint, with no ground under the pointer. `aria-disabled` keeps it in the tab order and stops nothing: the app that hears the command refuses it.
- **No default and no script.** A list that removed its own items would hold state the app owns, and nothing in it needs a keyboard of its own: the buttons are in the tab order.

Its page is [`dev/chips.html`](../../dev/chips.html), which links back here.

## Writes

None.

## Reads

- **`ul` with the class `chips`,** its `li` items, and the `button` at the end of each: its `commandfor`, `command`, `value` and `aria-label`, which are the platform's.
- **No variant.** A value is plain words or code, in one look.
- **The platform's own states,** on the remove button: `:hover`, `:active`, `:focus-visible` and `:disabled`; and its `aria-disabled="true"`.
- **The tokens:** the group `ins.chips`, in `tokens/chips.tokens.json`, with its parts `ins.chips.chip` and `ins.chips.chip.remove`, and nothing outside it.

## Sends

The command `--remove`, from each button to the list (`commandfor` its id), with the value in the button's `value`. Each button says `type="button"`: without it, a button with a command does nothing inside a form.

The app, hearing the command at the root, removes the value and names the next place for the focus, since the one that had it is gone: the next button, or the one before, or, after the last chip, the field that adds. A held Enter would empty the list, and then send the form from the field, so its repeats are ignored in both:

```js
addEventListener('keydown', (event) => {
  if (event.repeat && event.key === 'Enter' && (event.target === field || event.target.closest('.chips button'))) event.preventDefault()
}, true)

document.addEventListener('command', ({ command, source }) => {
  const list = source.closest('.chips')
  if (command !== '--remove' || !list) return
  const place = [...list.querySelectorAll('button')].indexOf(source)
  remove(source.value) // the app's own; it may refuse, and then says why
  if (source.isConnected) return
  const left = document.getElementById(list.id)?.querySelectorAll('button') ?? []
  ;(left[place] ?? left[place - 1] ?? field).focus()
}, true)
```

`remove` and `field` are the app's. With no field that adds, the place is the list's heading, with `tabindex="-1"`. An app that draws the list again keeps its `id`. One whose answer comes later splits `remove` in two: the listener, now `async`, awaits the answer, then counts the place, and only then takes the chip away, since another chip may have gone in the meantime. It then moves the focus only if nothing has it, `document.activeElement === document.body`: the person may have gone elsewhere.

## Default

The chips in a row that wraps, `space.1` (5 px) apart, with no bullets and no margin. A chip is a pill, `radius.round`, on the fill, `color.fill`, with a light edge, `color.line` at `border.1` (1 px), its text in `color.text.1` in the small style, `typography.small`, padded `space.3` (13 px) at the start and `space.1` (5 px) at the end, the text and the button `space.1` (5 px) apart. The remove button is a circle the size of the icon, `size.icon` (21 px), clear, its icon in the secondary text, `color.text.2`.

## States

- **Under the pointer** (`:hover`), the remove button shows the deep fill, `color.fillDeep`, under its icon, and the icon takes the primary text, `color.text.1`.
- **Held down** (`:active`), the circle keeps the deep fill, `color.fillDeep`, the ground a neutral control takes when pressed, so it looks as it does under the pointer. It does not take the strong line's grey, `color.lineStrong`: that is an edge, and on it the focus ring of a button pressed from the keyboard would fall to 2.20:1 in light and 1.73:1 in dark.
- **Unavailable** (`disabled` or `aria-disabled="true"`), the icon takes the disabled text, `color.text.disabled`, and the circle stays clear under the pointer and held down.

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

The chip's edge, `line` on `fill`, owes nothing: the fill, and the button's icon, say where the chip is. The icon of an unavailable button, `text.disabled` on `fill`, owes nothing either: WCAG exempts what cannot be used.

## Without script

The same to see. The buttons still send `--remove`, but nothing removes a value until the app answers.

## Not built

A chip that is itself a choice, a chip list the keyboard moves through with the arrows.
