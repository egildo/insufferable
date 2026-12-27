# Choices: scout's note

## The answer

Keep the simple markup as the example. Its name is long but true, while naming by the title costs three ids a row, and one mistyped id silently loses the explanation. Rows of checkboxes are already drawn as radio rows are, so the document may say so once its sentences change. The element has two faults: a long unbroken word widens it, and disabled rows are only half grey.

## What I saw

Probe: [element-choices.mjs](../../probes/element-choices.mjs), Playwright's Chromium 153, Firefox 155, WebKit 26.6. Names and descriptions come from Chromium's own tree; Playwright's snapshot of the other two gave the same names and shows no descriptions.

- read: the [Authoring Practices](https://www.w3.org/WAI/ARIA/apg/patterns/radio/) advise `aria-describedby` for extra information. [Label in Name](https://www.w3.org/TR/WCAG22/#label-in-name), a rule, asks that the name contain the visible label; putting it first is a best practice. [HTML](https://html.spec.whatwg.org/multipage/forms.html#the-label-element) calls `label` a caption and says nothing there about names.
- reasoned: none of the four breaks the rule.

**Naming**, all observed. The kit's row reads "By name", `#riepilogo-s1 p`, 4.

| | (a) shipped | (b) `labelledby` and `describedby` | (c) `describedby` alone | (d) explanation outside the label |
| --- | --- | --- | --- | --- |
| Name | "By name #riepilogo-s1 p 4" | "By name" | as (a) | "By name" |
| Description | none | "#riepilogo-s1 p 4" | the same words again | as (b) |
| Practical-pig | "Hard one goes into the other" | "Hard", then the explanation | explanation twice | as (b) |
| Click on explanation or count | chooses | chooses | chooses | does nothing |
| Ids per row | 0 | 3 | 2 | 2 |
| Extra characters | 0 | 154 | 97 | 97 |
| Drawing | the kit's | unchanged | unchanged | falls out of the row and its tint |

- observed: all four send the same value. The explanation can be selected, copied and pasted. In WebKit, dragging across it inside the label also chose the row.
- observed: two groups reusing the ids in (b): the second group takes the first's names and descriptions.
- observed (control): a mistyped `aria-labelledby` falls back to the long name. A mistyped `aria-describedby` leaves "Clearance" with no explanation at all. Nothing on screen shows it.
- observed: written `4 matches` inside `data`, the count is heard as "4 matches", in name or description. That visible word is the least I found; the app chooses it.

**Checkbox rows.**

- observed: ground, text and ring match radio rows when plain, ticked, ticked beside ticked, disabled, ticked and disabled, or refused. Wrapped titles, right to left and the focus ring match too.
- observed: each box is a Tab stop (Option and Tab in WebKit). Arrows change nothing. All ticked, enabled values are sent. Native boxes outside behave alike.
- observed: a mixed box that is unticked has a plain row; a mixed box that is also ticked has a tinted one.
- observed: in forced colours (Chromium, Firefox) the tint is gone and the native mark tells the chosen row.

**Sentences that speak only of radios,** by line: [choices.md](../../../../src/components/choices.md) 3, 13, 15, 17 ("Not built"); [choices.css](../../../../src/components/choices.css) 2–6; [tokens](../../../../tokens/choices.tokens.json) 4, 9; [drawing](../../../../src/components/choicerow.component.kdl) 1, 4, 7, 8, 11, and 21, which sets `type=radio`, so it needs more than words; [specs.md](../../../../specs.md) 440; [manual.md](../../../../manual.md) 90; [dev page](../../../../dev/choices.html) 11, with no checkbox specimen.

**Two glances.**

- observed: `aria-disabled="true"` leaves the row plain, neither grey nor half grey, and a click still chooses it. Outside the rows the label is grey (Chromium).
- observed: at 240 px, selectors with spaces or hyphens wrap. `section.paragrafi_introduttivi_della_sottosezione`, which I made up, stretches the fieldset to about 460 px in all three. Probe-only `min-inline-size: 0`, `minmax(0, 1fr)` and `overflow-wrap: anywhere` held it at 240.

## What surprised me

- A row with `disabled` is itself half grey: title and count grey, the explanation stays in the second text colour. Radio and checkbox alike.
- In forced colours every checkbox and radio button gains a boxed outline, from `choice.css`, so a refused one looks like the rest.
- The added ids broke no click and Chromium dropped no description. The risk is the writer's slip.

## What I could not settle

- unknown: what any screen reader says, or whether it reads the description.
- unknown: Firefox's and WebKit's descriptions.
- unknown: installed browsers, Windows high contrast, touch, and the focus ring in forced colours.
