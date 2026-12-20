# Listbox

The native `<select>` drawn as a list: `size` above 1, or `multiple`. No custom element and no command.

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

## Reads

- **`size` above 1, or `multiple`,** `select:is([multiple], [size]:not([size='1']))`. No class.
- **The select is a field,** drawn by the field's rule, and reads what a [field](./field.md) reads: `disabled`, `aria-disabled="true"`, `aria-invalid="true"` and `:user-invalid`.
- **An option's states:** chosen, `:checked`, or `aria-selected="true"`; `disabled`, or `aria-disabled="true"`, its own or its list's; the platform's `:hover` and `:focus-visible`.
- **The tokens:** the group `ins.listbox`, in `tokens/listbox.tokens.json`, beside the field's. Each of its tokens is an alias of a role or a scale.

## Sends

Nothing of its own. **The platform does the rest:** the choice, one or several (`multiple`, with Shift and the platform's modifier), the arrows, the form's value, `change`.

## Default

The list is a field: its ground, edge and corners. **Exactly `size` rows show.** The platform makes the list `size` rows of its own height, so an option has no room above or below, `space.0` (0 px), and the list measures its content box where the field measures its border box: its padding and edge then add to the rows instead of hiding one. An option is a row in `color.text.1` on no ground, with `space.2` (8 px) along the line and corners of `radius.1` (8 px).

## States

- **Under the pointer** an option shows the fill, `color.fill`; a chosen one darkens to the strong accent, `color.accentStrong`.
- **Chosen**, an option takes the accent's ground and the text on it, `color.accent` and `color.onAccent`, so a list of several chosen reads at a glance.
- **Disabled**, an option keeps no ground and greys its words, `color.text.disabled`; one both chosen and disabled sits on the line's grey, `color.line`, so the choice still shows.
- **The list itself**, disabled or invalid, is drawn as a field is. Disabled, by `disabled` or `aria-disabled="true"`, its options grey with it, as disabled options do: the platform disables the options of a list it disables, and the option's rule reads a list's `aria-disabled` as its own.

## Keyboard

The platform's: the arrows move the choice, and in a list of several Shift and the platform's modifier extend it. **Where the platform lets an option take focus,** as Chrome's customizable select does, the arrows move focus and Space or Enter chooses.

## Focus

Where an option takes focus, it is ringed inside its edge, so the list does not clip the ring: an outline of `ring.width` (2 px) in `ring.color`, the accent, at `ring.inset` (-2 px); on a chosen option the ring takes the text on the accent, `color.onAccent`, since the accent would vanish into its ground. Elsewhere the select takes focus whole, ringed as a field.

## Right to left

Nothing of its own. The padding is logical, so an option's words start on the right.

## Contrast

The pairs it forms, in light and in dark, measured with `contrast` from `src/color.ts` on the colours the built stylesheet resolves. Those marked as gated are in the contrast gate, `src/color.ts`, which refuses a theme that breaks them. The list's own edge and ground are the field's.

| Pair | Owes | Light | Dark | |
|---|---|---|---|---|
| `text.1` on `surface`, an option | 4.5 | 16.92 | 14.88 | gated |
| `text.1` on `fill`, under the pointer | 4.5 | 15.93 | 11.81 | gated |
| `onAccent` on `accent`, chosen | 4.5 | 5.28 | 5.81 | gated |
| `onAccent` on `accentStrong`, chosen under the pointer | 4.5 | 7.88 | 7.57 | not gated |
| `accent` on `surface`, the ring on an option | 3 | 5.15 | 5.81 | gated, at 4.5 |
| `onAccent` on `accent`, the ring on a chosen option | 3 | 5.28 | 5.81 | gated, at 4.5 |

The disabled text owes nothing: WCAG exempts an inactive control.

## Without script

The same. The list, its choice and its keys are the platform's.

## Not built

Options holding more than text, until the customizable select reaches the list in every browser.
