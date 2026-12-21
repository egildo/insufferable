# Count

A number after a control's name: `<data value="26">26</data>` inside a `button`, a tab, a `summary`, a `label`, a `legend` or a tree row's name. `data` is the platform's element for a value a machine can read.

```html
<button>Messages <data value="3">3</data></button>
```

Its page is [`dev/count.html`](../../dev/count.html), which links back here.

## Writes

None. The app writes the number, its `value` and its figures together.

## Reads

- **Where it sits:** a `data` that is a child of a `button`, a `summary`, a `label`, a `legend` or a tree row's name, `:is(button, summary, label, legend, insufferable-tree li > span) > data`. A tab is a button. No class.
- **Only inside a control.** A `data` in running text is left alone.
- **The tokens:** the group `ins.count`, in `tokens/count.tokens.json`, its one token the weight.

## Sends

None.

## Default

**The colour around it.** A count keeps its control's colour, so it keeps that colour's contrast on every ground, the solid button's and the selected tab's included. Its weight is regular, `font.weight.regular` (`ins.count`), which sets it apart beside a medium name: a button's, a tab's, a summary's, a segment's. A choice's label, a legend and a tree row's name are regular already, so there nothing but its place sets it apart. Its figures are tabular, so a count that changes does not move the name while it keeps its number of digits.

## States

None of its own: it takes its control's colour in each of the control's states, pressed, selected and disabled among them.

## Keyboard

None. A count is not reached: its control is.

## Focus

None. Its control's ring is drawn round it.

## Right to left

Nothing of its own. It follows its control's name, so it sits to the left of it; its figures are the ones the app writes, Arabic-Indic among them.

## Contrast

None of its own. It is drawn in its control's colour on its control's ground, and owes what its control owes.

## Without script

The same. A count is text drawn by a stylesheet.

A count with three digits keeps its figures tabular, so a count that grows from 99 to 128 widens by one digit and moves nothing but its own end.

## Not built

A badge: a count on a ground of its own, apart from its control's colour.
