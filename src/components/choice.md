# Checkbox, radio, switch

The native `<input type="checkbox">` and `<input type="radio">`, drawn by the platform in the accent (`accent-color`), and the switch, a checkbox with `role="switch"`: for a yes or no, and for one answer or several out of a few.

**When not.** A switch is only for what takes effect at once, outside a form: what waits for a button such as Save is a checkbox. A command that stays down, like Bold, is a [toggle button](./button.md). For one answer that is a word the person already knows, where room is short, use a [`<select>`](./field.md).

In plain HTML, with what was tried: [radio buttons, select, checkbox or switch](https://codeberg.org/egildo/insufferable/src/branch/main/docs/recipes/radio-select-checkbox-or-switch.md), [picking a day](https://codeberg.org/egildo/insufferable/src/branch/main/docs/recipes/picking-a-day.md), [reordering rows](https://codeberg.org/egildo/insufferable/src/branch/main/docs/recipes/reordering-rows.md) and [changed by somebody else](https://codeberg.org/egildo/insufferable/src/branch/main/docs/recipes/changed-by-somebody-else.md).

```html
<label><input type="checkbox" name="ripe" checked> Ripe</label>
<label><input type="radio" name="cook" value="baked"> Baked</label>
<label><input type="checkbox" role="switch"> Notifications</label>
```

Its page is [`dev/choice.html`](../../dev/choice.html), which links back here.

## Writes

None. The stylesheet draws them, and nothing sets an attribute or a property on them.

## Reads

- **The kind, as the platform's input type:** `checkbox` or `radio`; and `role="switch"` on a checkbox, which is both what it means and what draws it. Safari's `switch` attribute is not used: only Safari has it. No class.
- **Checked is `:checked`,** the selection axis.
- **`disabled`, or `aria-disabled="true"`,** which greys the label and the switch's track. The checkbox's and the radio button's own box is the platform's, and greys only for `disabled`. An `aria-disabled` one still turns: the app turns it back.
- **A label holding one,** `label:has(> input:is([type=checkbox], [type=radio]))`, which sits it beside its words.
- **`aria-invalid="true"`, or the platform's `:user-invalid`,** which rings a checkbox or a radio button in the danger colour and turns a switch's edge to it. A refused question of radio buttons is marked once, on its group: `aria-invalid="true"` on a `fieldset` with `role="radiogroup"` rings each of its radio buttons.
- **`indeterminate`,** the checkbox's third state, a property only script sets; the platform draws it.
- **The platform's own state** `:focus-visible`.
- **The tokens:** the groups `ins.choice`, `ins.checkbox` and `ins.switch`, in `tokens/choice.tokens.json`, and nothing outside them. Each of their tokens is an alias of a role or a scale.

## Sends

Nothing of its own. Each sends what the platform's input sends: `input` and `change`, and its value with the form when it is checked.

## Default

- **A checkbox or a radio button** is drawn by the platform in the accent, `color.accent`, `size.box` (16 px) square.
- **A label holding one** sits it beside its words, `space.2` (8 px) apart, in the body style, `typography.body`, in `color.text.1`. The box is level with the label's first line, centred on it by the line's own height, which the input reads from the label's font: at the default and at the compact density, and however far the words wrap; it is never centred on the whole label.
- **Several under one question** go in a plain `<fieldset>` named by its `<legend>`, which the kit draws [as one more field](./field.md#default): the legend as a label, the answers on one line that wraps, and no box.
- **The switch** is the input alone: `appearance: none`, `size.track` (29 px) wide and `size.box` (16 px) tall, fully round, `radius.round`. Its track is the background, `color.lineStrong`, with an edge of the same at `border.1` (1 px); its thumb is a circle in the surface colour, `color.surface`, drawn by a gradient, at the start.

## States

- **Checked**, the switch's track and edge take the accent, `color.accent`, and its thumb moves to the end. The checkbox and the radio button are the platform's, in the accent.
- **Invalid**, `aria-invalid="true"` or `:user-invalid`: a checkbox or a radio button, whose own edge the platform draws and no stylesheet can colour, takes a ring of `ring.width` (2 px) in `color.danger`, `ring.outset` (2 px) outside it, at rest; a switch's track edge turns to `color.danger`. The browser rings every radio button of a refused question, and so does the mark on the group. From the keyboard the ring is the accent's, so the place of the keyboard is not lost. The message that says why is the app's, beside the label, named by `aria-describedby`.
- **Disabled**, a label greys with its input, to `color.text.disabled`. The switch's track and edge turn light, `color.line`, on or off.
- **In forced colours** a drawn thumb is not painted, so the switch is the platform's own checkbox, a tick when it is on. It is still a switch by its role.

## Keyboard

The platform's. Tab reaches a checkbox or a switch, and Space turns it. A group of radio buttons of one `name` is one tab stop; the arrows move the choice.

## Focus

From the keyboard (`:focus-visible`) the box or the track is ringed: an outline of `ring.width` (2 px) in `ring.color`, the accent, `ring.outset` (2 px) outside it, always there and clear at rest.

## Right to left

The label sits the box at the start, on the right. The switch is mirrored, by `scale: -1 1` under `:dir(rtl)`: off, its thumb is on the right; on, on the left.

## Contrast

The pairs it forms, in light and in dark, measured with `contrast` from `src/color.ts` on the colours the built stylesheet resolves. Those marked as gated are in the contrast gate, `src/color.ts`, which refuses a theme that breaks them.

| Pair | Owes | Light | Dark | |
|---|---|---|---|---|
| `text.1` on `surface`, the words | 4.5 | 16.92 | 14.88 | gated |
| `accent` on `surface`, a checked box and a switch that is on | 3 | 7.70 | 8.37 | gated, at 4.5 |
| `lineStrong` on `surface`, the switch's track when off | 3 | 3.49 | 4.84 | gated |
| `surface` on `lineStrong`, the thumb when off | 3 | 3.49 | 4.84 | gated, as the pair above |
| `surface` on `accent`, the thumb when on | 3 | 7.70 | 8.37 | gated, as `accent` on `surface` |
| `accent` on `surface`, the focus ring | 3 | 7.70 | 8.37 | gated, at 4.5 |
| `danger` on `surface`, the invalid ring and edge | 3 | 5.61 | 7.19 | gated, at 4.5 |

The edge of an unchecked checkbox or radio button is the platform's and is not measured. The disabled text and track owe nothing: WCAG exempts an inactive control.

## Without script

The same, but for `indeterminate`, which only script sets.

## Not built

Sizes. The checkbox's and the radio button's own box drawn by the kit: it is the platform's, in the accent.
