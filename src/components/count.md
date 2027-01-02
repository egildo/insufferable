# Count

A number after a name, such as how many messages wait: `<data value="26">26</data>` inside a `button`, a tab, a `summary`, a `label`, a `legend`, a heading in a `header`, as a pane's, or a tree row's name. `data` is the platform's element for a value a machine can read.

**When not.** For news that somebody waits for: nothing announces a count that changes, so write a sentence in a `role="status"`, a part of the page whose changes are read out. A number in running text stays plain text.

In plain HTML, with what was tried: [names and announcements](https://codeberg.org/egildo/insufferable/src/branch/main/docs/recipes/names-and-announcements.md).

```html
<button type="button">Messages <data value="3">3</data></button>
```

Its page is [`dev/count.html`](../../dev/count.html), which links back here.

## Writes

None. The app writes the number, its `value` and its figures together.

- **A space before it.** Without one a tab, a legend and a heading are named "Messages3".
- **Nothing to count, no count.** An empty `data` still takes the gap beside the name in a button, a summary, a label and a tree row, so leave it out or give it `hidden`. Zero is a number, and is drawn.
- **In an icon button** the `aria-label` replaces what is inside, so the number goes in the label too: `aria-label="Messages, 3"`.

## Reads

- **Where it sits:** a `data` that is a child of a `button`, a `summary`, a `label`, a `legend` or a tree row's name, `:is(button, summary, label, legend, insufferable-tree li > span) > data`, or of a heading that is a child of a `header`. A tab is a button. No class.
- **Only there.** A `data` in running text is left alone.
- **The tokens:** the group `ins.count`, in `tokens/count.tokens.json`: the weight, and the room before a count in running text, `ins.count.inline`.

## Sends

None. Nothing announces a count that changes. It serves a person who comes to look.

## Default

**Apart from the name.** A button, a summary, a label and a tree row set their parts apart themselves. In a tab, a legend and a heading the name is running text, so there the count adds `space.1` (5 px) to the word space before it, and stands about as far from the name as on a button; in larger type the word space is wider.

**The colour around it.** A count keeps its control's colour, so it keeps that colour's contrast on every ground, the solid button's and the selected tab's included. Its weight is regular, `font.weight.regular` (`ins.count`), which sets it apart beside a medium name: a button's, a tab's, a summary's, a segment's, a pane's. A choice's label, a legend and a tree row's name are regular already, so there its room alone sets it apart. Its figures are tabular, so a count that changes does not move the name while it keeps its number of digits.

## States

None of its own: it takes its control's colour in each of the control's states, pressed, selected and disabled among them.

## Keyboard

None. A count is not reached: its control is.

## Focus

None. Its control's ring is drawn round it.

## Right to left

Nothing of its own. It follows its control's name, so it sits to the left of it. It does so after a Latin name too, as it sits to the right of an Arabic name in a left-to-right page: `unicode-bidi: isolate` keeps it out of the name's direction. Its figures are the ones the app writes, Arabic-Indic among them. A name in the other direction that ends in a full stop goes in a `<bdi>`, or the stop is drawn at the wrong side, with a count or without. Nobody knows how a person's or a file's name will end, so a name the page did not write itself always does. In a right-to-left page a sign or a plain space inside the count follows the page, as in any text there, so +3 is drawn 3+. `Intl.NumberFormat`, given a right-to-left language, writes the mark that keeps a sign in its place, and a separator that holds.

## Contrast

None of its own. It is drawn in its control's colour on its control's ground, and owes what its control owes.

## Without script

The same. A count is text drawn by a stylesheet.

A count with three digits keeps its figures tabular, so a count that grows from 99 to 128 widens by one digit and moves nothing but its own end.

## Not built

A badge: a count on a ground of its own, apart from its control's colour.
