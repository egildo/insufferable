# Listbox

The native `<select>` drawn as a list that stays in view: `size` above 1, or `multiple`. No custom element and no command.

**When not.** For several, use [checkboxes](./choice.md) in a `<fieldset>`, which may scroll if they are many: in a `multiple` list, most browsers let one arrow, letter or plain click replace the whole set. For long answers, use radio buttons or checkboxes, whose words wrap in every browser.

In plain HTML, with what was tried: [radio buttons, select, checkbox or switch](https://codeberg.org/egildo/insufferable/src/branch/main/docs/recipes/radio-select-checkbox-or-switch.md).

```html
<label>Fruit
  <select name="fruit" size="5">
    <option selected>Apple</option>
    <option>Pear</option>
    <option disabled>Fig</option>
  </select>
</label>
```

Its page is [`dev/listbox.html`](../../dev/listbox.html), which links back here.

## Writes

None. The platform keeps the choice; the stylesheet draws it.

**Only Chromium with this stylesheet keeps the set** of a list of several when a plain arrow, letter or click lands. Elsewhere the one option takes the place of them all. A set that took ten presses to make should not hang on one.

## Reads

- **`size` above 1, or `multiple`,** `select:is([multiple], [size]:not([size='1']))`. No class.
- **The select is a field,** drawn by the field's rule, and reads what a [field](./field.md) reads: `disabled`, `aria-disabled="true"`, `aria-invalid="true"` and `:user-invalid`.
- **An option's states:** chosen, `:checked`, or `aria-selected="true"`; `disabled`, or `aria-disabled="true"`, its own or its list's; the platform's `:hover` and `:focus-visible`; and whether focus is in the list, `select:focus-within`, which is the list's own and also holds where the platform lets an option, and not the select, take focus.
- **The tokens:** the group `ins.listbox`, in `tokens/listbox.tokens.json`, beside the field's. Each of its tokens is an alias of a role or a scale.

## Sends

Nothing of its own. **The platform does the rest:** the choice, one or several (`multiple`), the arrows, the form's value, `change`.

## Default

The list is a field: its ground, edge and corners. **Exactly `size` rows show.** The platform makes the list `size` rows of its own height, so an option has no room above or below, `space.0` (0 px), and the list measures its content box where the field measures its border box: its padding and edge then add to the rows instead of hiding one. An option is a row in `color.text.1` on no ground, with `space.2` (8 px) along the line and corners of `radius.1` (8 px).

**A long option stays in its box.** The list is at most as wide as the space it stands in (`max-inline-size`), so in Chromium and Firefox a long option does not widen the page. Two cases remain. In Safari's engine the list grows to its longest option: held narrower, it would cut that option with no way to scroll to its end. And a box that takes its width from the list, such as a table cell or a float, still grows with it in Firefox and Safari's engine. An option is one line, cut short where the list ends. In Chromium, one that is chosen or has focus wraps, so that it can be read whole without script, and a key that reaches it shows it. Firefox keeps that one on one line too and cuts it, with no way to scroll to its end. A list that takes `size` rows shows fewer while a wrapped option is in it, and scrolls, as the platform's does. The platform's own list, where the browser has no customizable select, clips each option at its edge and does not wrap; in Safari's engine it does not scroll sideways either.

## States

- **Under the pointer** an option shows the fill, `color.fill`; a chosen one in the list that has focus darkens to the strong accent, `color.accentStrong`, and one in a list without focus keeps its tint.
- **Chosen**, an option reads in two ways, as a tree's selected row does, so that the choice is told from the focus. In the list that has focus it takes the full accent and the text on it, `color.accent` and `color.onAccent`. While focus is elsewhere it keeps the accent's tint, `color.accentTint`, with a bar of the accent, `color.accent`, at its start, `border.2` (2 px) wide, the corners on the bar's side square; the bar's width comes out of the padding, so choosing moves nothing. Either way a list of several chosen reads at a glance.
- **Disabled**, an option keeps no ground and greys its words, `color.text.disabled`; one both chosen and disabled sits on the line's grey, `color.line`, with its bar in the disabled text, so the choice still shows, with or without focus in the list.
- **Forced colours** drop the grounds, the full accent and the tint with them; what the page keeps is the borders and outlines, so the bar of a chosen option and the ring of the option with focus are what tell the choice from the focus there. The stylesheet names no system colour, which the rules forbid, so it does not paint a chosen option in `Highlight`: that is the platform's, and unchecked here.
- **The list itself**, disabled or invalid, is drawn as a field is. Disabled, by `disabled` or `aria-disabled="true"`, its options grey with it, as disabled options do: the platform disables the options of a list it disables, and the option's rule reads a list's `aria-disabled` as its own.

## Keyboard

The platform's: the arrows move the choice. In a list of several a plain arrow or a letter replaces the set, and Shift or the platform's modifier extends it. **Where the platform lets an option take focus,** as Chrome's customizable select does, the arrows move focus, and Space or Enter chooses; in a list of several, Space or a plain click adds or takes away one option and leaves the others.

## Focus

Where an option takes focus, it is ringed inside its edge, so the list does not clip the ring: an outline of `ring.width` (2 px) in `ring.color`, the accent, at `ring.inset` (-2 px); on a chosen option in the list that has focus the ring takes the text on the accent, `color.onAccent`, since the accent would vanish into its ground. The ring is the option that has focus and the full accent the option chosen; they are two marks and move apart, as the arrows move focus in a list whose choice stays. Elsewhere the select takes focus whole, ringed as a field.

## Right to left

Nothing of its own. The padding and the bar's border are logical, so an option's words start on the right and the bar stands at its right.

## Contrast

The pairs it forms, in light and in dark, measured with `contrast` from `src/color.ts` on the colours the built stylesheet resolves. Those marked as gated are in the contrast gate, `src/color.ts`, which refuses a theme that breaks them. The list's own edge and ground are the field's.

| Pair | Owes | Light | Dark | |
|---|---|---|---|---|
| `text.1` on `surface`, an option | 4.5 | 16.92 | 14.88 | gated |
| `text.1` on `fill`, under the pointer | 4.5 | 15.93 | 11.81 | gated |
| `text.1` on `accentTint`, chosen, the list without focus | 4.5 | 16.35 | 14.20 | gated |
| `accent` on `accentTint`, the bar on a chosen option | 3 | 7.44 | 7.99 | gated, at 4.5 |
| `onAccent` on `accent`, chosen, the list with focus | 4.5 | 7.89 | 8.37 | gated |
| `onAccent` on `accentStrong`, chosen under the pointer | 4.5 | 10.71 | 10.80 | gated |
| `accent` on `surface`, the ring on an option | 3 | 7.70 | 8.37 | gated, at 4.5 |
| `onAccent` on `accent`, the ring on a chosen option | 3 | 7.89 | 8.37 | gated, at 4.5 |

The disabled text owes nothing: WCAG exempts an inactive control.

## Without script

The same. The list, its choice and its keys are the platform's. Without this stylesheet Chrome's list is the ordinary one, and its arrows move the choice.

## Not built

Options holding more than text, until the customizable select reaches the list in every browser.
