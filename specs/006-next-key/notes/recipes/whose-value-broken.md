# Whose value: trying to break it

## The answer

The idea holds; the page's markup and script do not. The weightiest assumption is that one field name means one declaration, so the form "carries the difference by itself". A second seal in the same form breaks the script at the second typed letter. Three smaller statements are also false.

## What I saw

All **observed** in Playwright's Chromium 153, Firefox 155 and WebKit 26.6, alike in all three. Probes: [behaviour](../../probes/recipe-whose-value-break.mjs), [kit row](../../probes/recipe-whose-value-break-kit.mjs). Each uses the markup and script copied out of the page. A failing `expect` is a break.

### Breaks that worked

| Change or act | What happened | Smallest repair |
| --- | --- | --- |
| The seal's fieldset pasted twice, `alt` typed in the second by keyboard | The mark goes ticked, unticked, ticked, unticked as she types S, e, a, l. It ends unticked: `alt=Seal` is sent and not declared. Clearing no longer empties the field. Control: one seal behaves | Put the element in the name (`seal2.alt`), or say one form to one element |
| Same, only the second seal ticked | Sent as `alt=`, `declare=alt`, `alt=`. Only the order of the entries says which seal. "Read `declare` first" by name cannot | Same |
| Script arrives after she types `S` in `alt`; then Backspace | `alt=""` is declared: a decoration nobody meant. Control, script in time: absent | On load, tick any row whose value differs from `data-otherwise` |
| Script arrives after she types `4` on the weight | 400 on show, unticked, beside "unticked: 700 from `.name`". The words are not true | Same line |
| Inherited weight is 500, the choices are 400 and 700 (`data-otherwise="500"`) | Clear the mark: the `select` is blank. Tick again: `declare=font-weight` is sent with no `font-weight` | Say that the value in force must be one of the options, and serve it |
| "With a script, give both buttons `type="button"` and Enter answers nothing" | Enter in the held field **sends the form**, `amount` without `answer`. Control, a second text field: nothing is sent | Keep the specimen's `preventDefault` on Enter |
| "`readonly` holds text only" | It also holds a date and a number (ArrowUp changes them only without it) | "holds what is typed: text, numbers, dates" |

Why the first happens (**reasoned**): with two fields of one name, `form.elements.alt` is a list, and a list of text fields reports an empty `value` and ignores writes. So the script thinks she has just deleted everything.

Why Enter sends (**read**): a form with no submit button and exactly one text field [submits on Enter](https://html.spec.whatwg.org/multipage/form-control-infrastructure.html#implicit-submission). The recipe's held form is exactly that.

### Breaks that did not work

- Right to left: `.name` in the source sentence keeps its dot in front.
- A long property name (`text-decoration-thickness`) beside the weight: the value shrinks from 144 to 35 px at 320, and to 26 at 280. It shrinks the same with every sentence removed, so this is the kit's name column, not the recipe. Worth a line in the element's plan.

### Links checked against what they are said to say (read)

- [`output`](https://html.spec.whatwg.org/multipage/form-elements.html#the-output-element): says calculation or user's action, as the recipe has it. "It is a live status" is not in that section; it comes from the accessibility mapping and is unlinked.
- [`readonly`](https://html.spec.whatwg.org/multipage/input.html#the-readonly-attribute): does **not** say "text only". The same page says it can stop a Date input from changing, and not a Checkbox.
- [`setProperty`](https://drafts.csswg.org/cssom/#dom-cssstyledeclaration-setproperty): an empty value removes the declaration. Supported.

## What surprised me

The recipe's own document already holds two elements, the line and the seal. It works only because no property appears in both. The specimen does not share the held-form fault: it stops Enter itself. The script also has no handling for units, so it cannot serve the table's font-size row (**reasoned**, from reading it).

## What I could not settle

- Whether installed browsers submit on Enter as the engines do. The specification only encourages implicit submission.
- How often a real server redraws one form for several elements.
- Nothing about screen readers was tried.
