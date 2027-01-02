# Field

The native `<input>` that takes text, `<textarea>` and `<select>`, each named by a `<label>`: an answer that is typed, or picked from a list. And the plain `<fieldset>`, which puts several under one name, its `<legend>`.

**When not.** For a measure that may be written 1,5, not `type="number"`, which may send it as 15: write a text field with `inputmode="decimal"` and a `pattern`. For answers that must be read to choose, not a `<select>` but [radio buttons or checkboxes](./choice.md).

In plain HTML, with what was tried: [one answer changes the next](https://codeberg.org/egildo/insufferable/src/branch/main/docs/recipes/one-answer-changes-the-next.md), [decimal numbers](https://codeberg.org/egildo/insufferable/src/branch/main/docs/recipes/decimal-numbers.md), [picking a day](https://codeberg.org/egildo/insufferable/src/branch/main/docs/recipes/picking-a-day.md), [help beside a field](https://codeberg.org/egildo/insufferable/src/branch/main/docs/recipes/help-beside-a-field.md), [read-only or disabled](https://codeberg.org/egildo/insufferable/src/branch/main/docs/recipes/read-only-or-disabled.md), [errors under the field](https://codeberg.org/egildo/insufferable/src/branch/main/docs/recipes/errors-under-the-field.md), [refused by the server](https://codeberg.org/egildo/insufferable/src/branch/main/docs/recipes/refused-by-the-server.md), [what a refused form keeps](https://codeberg.org/egildo/insufferable/src/branch/main/docs/recipes/what-a-refused-form-keeps.md), [sent twice](https://codeberg.org/egildo/insufferable/src/branch/main/docs/recipes/sent-twice.md) and [changed by somebody else](https://codeberg.org/egildo/insufferable/src/branch/main/docs/recipes/changed-by-somebody-else.md).

```html
<label>Email <input type="email" name="email" required aria-describedby="email-hint"></label>
<small id="email-hint">Used only for the receipt.</small>
<label>Season <select name="season"><option>Autumn</option><option>Winter</option></select></label>
```

A field without a `name` is not sent. A hint stands after the label, in view, tied by `aria-describedby`; inside the label it would become part of the field's name. A measure in a text field is sent as typed, comma or point, and the app reads both.

Several fields under one name, and a question with its answers:

```html
<fieldset>
  <legend>Where it is delivered</legend>
  <label>Street <input name="street" autocomplete="street-address"></label>
  <label>Town <input name="town" autocomplete="address-level2"></label>
</fieldset>
<fieldset>
  <legend>How will you cook it?</legend>
  <label><input type="radio" name="cook" value="baked"> Baked</label>
  <label><input type="radio" name="cook" value="stewed"> Stewed</label>
</fieldset>
```

Its page is [`dev/field.html`](../../dev/field.html), which links back here.

## Writes

None. The stylesheet draws the field and its label, and nothing sets an attribute or a property on them.

## Reads

- **The kind, as the platform's element:** every `input` that takes text, `textarea` and `select`. No class.
- **The selector** is every input that takes text, `:where(input:not([type=checkbox], [type=radio], …))`, with no weight of its own.
- **A label holding its field,** `label:has(> :is(textarea, select, input…))`, which stacks above it. A label naming its field with `for` stays where it is, in the label style.
- **A `<fieldset>` with no class.** When all it holds to fill in is radio buttons and checkboxes it is a question, with or without a button; with any other field, or another `fieldset`, it is a group of fields. One with a class is left alone: the kit's own, [`segmented`](./segmented.md), [`choices`](./choices.md) and [`properties`](./properties.md), draw themselves, and yours is yours. The rules have no weight, so a card, a dialog or a rule of the kit's outranks them.
- **`disabled`, or `aria-disabled="true"`.**
- **Invalid:** the platform's `:user-invalid`, which waits until the person has changed the field and left it wrong, or `aria-invalid="true"` set by the app.
- **`placeholder`,** through `::placeholder`.
- **The platform's own state** `:focus-visible`.
- **A select** takes the platform's customizable look (`appearance: base-select`) where the browser has it, and stays the browser's own elsewhere.
- **The tokens:** the groups `ins.field`, `ins.label` and `ins.fieldset`, in `tokens/field.tokens.json`, and nothing outside them. Each of their tokens is an alias of a role or a scale.

## Sends

Nothing of its own. A field sends what the platform's sends: `input` as its value changes, `change` when it is settled, `invalid` when its form is submitted with a value it refuses, and its value with the form.

## Default

The text colour, `color.text.1`, on the surface, `color.surface`, with an edge of `color.lineStrong` at `border.1` (1 px) and corners of `radius.1` (8 px). One line stands `size.control` (34 px) tall, as a button does, so the two sit on one line at one height: its padding is `space.1` (5 px) across the line and `space.3` (13 px) along it, both counted from the outer side of the edge, whose `border.1` (1 px) they take in, and its words are in the body style, `typography.body`. The placeholder is in the secondary text, `color.text.2`, read as a hint.

**A label holding its field** stacks above it, `space.1` (5 px) apart, in the label style, `typography.label`, in `color.text.1`.

**A select's arrow** is the kit's chevron, the disclosure's, `size.dot` (8 px) square and `border.2` (2 px) thick in `color.text.2`. Chromium and WebKit draw it; Firefox keeps its own. In a select that is disabled it greys with the value.

**A group of fields** has a hairline, `color.line` at `border.1` (1 px), corners of `radius.1` (8 px) and, inside, `space.2` (8 px) above and below and `space.3` (13 px) at the sides; its legend, in the label style, `typography.label`, sits in the line. **A question** is drawn as one more field: no line and no room inside, its legend where a label stands, `space.1` (5 px) above the answers. The answers follow one another on a line that wraps, `space.3` (13 px) and a word space apart; in a list or in paragraphs the first stands as near the legend. A question whose last answer is a text field, “Other”, holds a field, and so has the line.

**The space between one field and the next is the page's,** and so is the space round a `<fieldset>`. With none, each label sits on the field before it and reads as its caption. The measure of the kit's own dialog holds the two apart: `form { display: grid; justify-items: start; gap: var(--ins-space-3) }`, which is `space.3` (13 px) between fields against `space.1` (5 px) inside them. Put the buttons of such a form in one element, or they stack.

**A field is never wider than what holds it,** a file input included: a select with a long option narrows to a phone, where Firefox and WebKit would widen the page. A closed select also clips what reaches past it, or Chromium and WebKit would let a long word with no break widen the page. A [list](./listbox.md), with `size` or `multiple`, still widens it in WebKit. In a crowded table a field inside its own label gives way to the words beside it; there, name the field with `aria-label`, or give it a `min-inline-size`. A row of fields that cannot wrap squeezes them until they cannot be read; let it wrap.

## States

- **Invalid**, by `:user-invalid` or `aria-invalid="true"`: the edge turns `danger`, `color.danger`.
- **Disabled**, by `disabled` or `aria-disabled="true"`: a grey fill, `color.fill`, grey text, `color.text.disabled`, and a light edge, `color.line`. `aria-disabled` only draws it: the field still takes typing, and the app refuses it. The placeholder greys with the value, `color.text.disabled`.
- **Held**, by `readonly`: drawn as any other. It is reached, copied and sent, and not typed in, so the words beside it say why. A `select` has no `readonly`.

## Keyboard

The platform's. Tab reaches the field, and the typing is the field's; a select opens its list with the platform's keys.

## Focus

The field that takes the typing (`:focus-visible`) is ringed outside its edge: an outline of `ring.width` (2 px) in `ring.color`, the accent, `ring.outset` (2 px) away, always there and clear at rest. A field that takes text matches `:focus-visible` from a click too, so it is ringed whenever it has focus.

## Right to left

Nothing of its own. Its padding is logical, so the text starts on the right, and a label stacks above its field at the start of the line.

## Contrast

The pairs it forms, in light and in dark, measured with `contrast` from `src/color.ts` on the colours the built stylesheet resolves. Those marked as gated are in the contrast gate, `src/color.ts`, which refuses a theme that breaks them.

| Pair | Owes | Light | Dark | |
|---|---|---|---|---|
| `text.1` on `surface`, the value and the label | 4.5 | 16.92 | 14.88 | gated |
| `text.2` on `surface`, the placeholder | 4.5 | 4.96 | 6.73 | gated |
| `lineStrong` on `surface`, the edge | 3 | 3.49 | 4.84 | gated |
| `danger` on `surface`, the invalid edge | 3 | 5.61 | 7.19 | gated, at 4.5 |
| `accent` on `surface`, the focus ring | 3 | 7.70 | 8.37 | gated, at 4.5 |

The disabled text owes nothing: WCAG exempts an inactive control.

## Without script

The same. A field is a native element drawn by a stylesheet, and `:user-invalid` is the platform's.

## Not built

A message under a field that says why it is refused: the app writes it beside the field, names it in `aria-describedby`, and takes away the words and `aria-invalid` when the answer changes. A button in place of the file input: the page writes one that calls the hidden input's `click()`. Sizes.
