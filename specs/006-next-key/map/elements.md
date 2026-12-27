# What the recipes ask of each element

Nineteen recipes used the kit as an app would, and this is what they met. It is the brief for the plans of phase 2, beside [the map's own table](../map.md#the-elements-one-by-one), which it does not repeat. The evidence is the probe named at the end of each line. Everything was observed at 0.5.5 in [the three engines of the test](../recipes/README.md#what-was-observed-and-in-what), unless a line says *read* or *reasoned*.

*Code* means the module or the stylesheet. *Page* means the element's document and its examples.

## What several elements share

- **Alt, Control and Command with an arrow, Home or End belong to the browser.** Tabs take Alt+Left for Left, cancel it and choose another tab, so Back by key is lost. Observed on tabs ([probe](../probes/recipe-place-answer-or-view-break.mjs)); read in the toolbar, the tree and the menu, where nobody ran it.
- **A command that somebody has already cancelled, or a key already taken, is left alone.** The menu opens on a Down that a grid or a vertical toolbar has used ([probe](../probes/recipe-what-else-grid-down.mjs)).
- **`type="button"`** on whatever the kit gives a command: [the row that holds it](./working.md#did-it-take-and-am-i-still-on-the-button).
- **Marks that vanish in forced colours**: the selected tab, the current page number and the busy ring were seen again ([probe](../probes/recipe-place-answer-or-view-marks.mjs)).
- **A set of custom states must be kept in a field.** The WebKit we ran forgot a set that nothing held in 59 of 60 loads, and one that was held in none ([probe](../probes/recipe-keep-this-beside-me-lead-states.mjs)). Search every module that reads its internals afresh.

## Tables and records

**Table.** *Code:*

- The header's box speaks for the enabled box in the first cell of each row without `hidden`. With that selector the element agreed with the recipe's own script ([probe](../probes/recipe-all-of-these-membership.mjs)). Still to settle: a nested table, two boxes in the first cell, and no eligible row.
- It counts again when the page is shown and after a reset ([probe](../probes/recipe-all-of-these-return.mjs)).
- The grid does not notice a person who is already inside when its script arrives: the arrows are dead and Tab leaves the table. It also loses its only Tab stop when a media query hides that column ([probe](../probes/recipe-read-work-or-write-repairs.mjs)).
- A sort button with no `type` takes the Enter meant for Save, in Firefox ([probe](../probes/recipe-read-work-or-write-trap.mjs)).
- A cell sorts by the first `data` or `time` anywhere in it. So a date placed under the variety's name, as [the notebook's plan](../../005-quince-notebook/plan.md) does on a phone, makes *Variety* sort by date. A `data` round the name, before the date, puts it right in the page ([probe](../probes/recipe-read-work-or-write-date.mjs)). The question for the plan: which fact in a cell identifies its column?
- `th scope="row"` is drawn like a column heading.

*Page:* filter with `hidden`; one control to a column; every row carries its own name, since `rowspan` breaks at the first sort; a bare “1,200” sorts before “900”; a column of fields does not sort; the total has a cell for every column; an app that sorts elsewhere listens with `capture`; the mark `aria-sort` is the app's to clear.

**Chips.** *Page:* a `textarea` stays the answer and the chips draw it. Hidden inputs lose the words on Back, on a refusal and when the script is late ([probe](../probes/recipe-one-you-never-stocked-printed.mjs)). After the last chip the focus goes to the field, and a held Enter is ignored ([probe](../probes/recipe-put-me-back-next-place.mjs)). The manual's tag input adds a chip at every `change`, which is wrong: a click on Save then makes a chip and sends nothing.

## Fields and choices

**Combobox.** *Code*, in the order of harm:

- When the *app* rewrites the list, the option a key has reached is kept, and if it has gone the next Enter only closes the list. When the *person* types, it is let go. A patched copy did both ([probe](../probes/recipe-one-you-never-stocked-repair.mjs)).
- The keys of a composition are left alone, by `isComposing` and by the old code 229, since Safari does not always report the first.
- Enter on a word of the person's own closes the list. Today it stays open over the button, and the click meant to send takes a suggestion ([probe](../probes/recipe-one-you-never-stocked-printed.mjs)).
- Shortening a closed list raises an error at the next key.
- Escape closes the list and nothing more (ruled on 27 December).
- A disabled option is left out by Firefox and counted by the others ([probe](../probes/recipe-one-you-never-stocked-late-waiting.mjs)).

*Page:* the `empty` line lies over the next control, so prefer a hint; “Results: {n}” instead of “{n} results”; removing the element leaves three attributes behind; the same `change` means a choice and a leaving.

**Field.** *Page:* a measure is text with a pattern, and the kit's own demo and starter use a number field for kilos; a date always has a `min`; a `readonly` field says why; a hint shown and tied by `aria-describedby`; a file behind a button. The starter's stale `aria-invalid` goes.

**Choice, Choices, Segmented, Listbox.** *Page:* rows of checkboxes are built, though `choices.md` says not; a switch stands outside the form; `aria-invalid` goes on a `radiogroup`, so the red edge should come from the group; a segmented control starts with a choice; `multiple` loses the set to one key ([probe](../probes/recipe-which-of-these-trial.mjs)).

**Calendar.** *Page:* an example that joins it to a date field, which stays outside and holds the answer; whatever is written inside is erased by the script; a day out of bounds still sends its command ([probe](../probes/recipe-the-day-month.mjs)).

**Slider.** *Page:* the figure stands in an `output` outside the label, and a script writes it, at the start too.

**Properties.** *Code:* one rule, `div.property > small { grid-column: 3 / -1 }`, gives the words about the source a place. Without it they squeeze the value from 144 px to 26. A long name still leaves it 35 ([probe](../probes/recipe-whose-value-break-kit.mjs)). *Page:* the name of a mark contains its element, or two rows send one name; the reset means “what was saved” in the document and something else on the page; clearing leaves 400 on show; *Take theirs* does nothing when a field already has a description, and `dev/page.js` throws after it.

## Places

**Tabs.** *Code:* the modified arrows and the type, above; ids made from a position. *Page:* a link into a panel shows nothing ([probe](../probes/recipe-all-or-one-part-panel.mjs)); a late script takes away what is being read ([probe](../probes/recipe-all-or-one-part-late.mjs)); the address may remember a tab and promise no more; a listener asks `defaultPrevented`; `hidden` is written by hand only on a panel that a script fills; the document says the strip scrolls by one method and the code uses another.

**Disclosure.** *Code:* open on paper; `details :target { scroll-margin-block-start: 8rem }`, because a linked passage hides its own title ([probe](../probes/recipe-all-or-one-part-fold.mjs)). *Page:* the `id` goes inside, after the summary; what a shared `name` costs; no field described from inside a closed fold.

**Link, Pagination, Breadcrumb.** *Code:* the link draws `aria-current`, by a rule with no weight. *Page:* the unreachable Previous has no `href`; the page links keep the query; the chevrons are swapped in a right-to-left page; the last link of the trail has its own address.

## Panes

**Shell.** *Code:* the pane that holds the focus becomes a popover, and Escape goes to the dock's button: fifteen lines on a copy ([probe](../probes/recipe-keep-this-beside-me-lead-shell.mjs)). The set of states, above. *Page:* the toolbar, and not the shell, opens the panes, so a page needs both scripts; a hidden pane with an empty required field stops Save in silence; Wider and Narrower. `dev/shell.html` points at a heading that does not exist, and Close Styles in the studio page names no target.

**Splitter.** *Code:* a click moves nothing and still sends `change`; setting its value from a script sends nothing, as with any input, so the buttons send both events themselves ([probe](../probes/recipe-keep-this-beside-me-width.mjs)).

**Toolbar.** *Code:* two conditions. The stop stays on the button that has the focus; when every button is unavailable, the first keeps it ([probe](../probes/recipe-put-me-back-lead.mjs)). The error on Escape in a narrow shell happens in all three engines.

**Tree.** *Code:* Space chooses, and never scrolls, not even inside a typed name; an arrow at either end does not scroll the page ([probe](../probes/recipe-look-before-choosing-edges.mjs)). *Page:* what it is before its script; that it sends nothing in a form; which attributes redrawn rows must carry ([probe](../probes/recipe-look-before-choosing-tree.mjs)).

## Layers

**Menu.** *Code:*

- It closes before its item acts. The dialog then returns to the menu's button by itself ([probe](../probes/recipe-put-me-back-lead.mjs)). In WebKit after a click it needs `tabindex="0"` on that button, or the focus put on the event's `source` as the menu opens.
- An `aria-disabled` item is reached and refuses. A press on a `disabled` item drops the focus and leaves the menu open with dead arrows ([probe](../probes/recipe-what-else-after.mjs)).
- Its items wrap, and the reason beside an unavailable one is legible: 2.6 to 1 today.
- It takes its name from the button that opened it, not from the first that could ([probe](../probes/recipe-what-else-button-in-a-row.mjs)).

*Page:* links do not go in it; items are direct children; one menu to a row, with an id of its own; opening it at the pointer.

**Dialog.** *Code:* the header stops being sticky when there is no room. *Page:* when the focus cannot return; `returnValue` keeps an old answer after Escape; `autofocus` on Cancel; how far Escape can be refused ([probe](../probes/recipe-let-me-have-it-back-escape.mjs)); `request-close` is not `close`; a status line inside the dialog. The example should stop asking “Discard the draft?”.

**Popover, Tooltip, Drawer.** The popover's rule for its place earns its keep: without it a definition opened mid-window over the field ([probe](../probes/recipe-explain-while-i-type-trial.mjs)). The tooltip should write `hint` where it now writes `manual`, so that one Escape closes one layer in Firefox and WebKit too ([probe](../probes/map-repairs.mjs)). The drawer's document sends whoever needs the page to an `aside`.

## News

**Toast.** *Page:* no Undo, no failure, no buttons; hidden on paper; only for a press that is out of view or gone. It covered up to 56% of the field in use on a phone's width ([probe](../probes/recipe-tell-me-what-happened-echo.mjs)).

**Callout.** *Page:* the exchange of two values; who takes an alert away; when to interrupt.

**Log.** *Page:* the role goes on the box, with `aria-live="off"` where a sentence speaks; the end is followed within 2 px, not 32. **Status.** *Page:* the mark announces nothing.

**Button.** *Code:* a word inside a `span` loses its name while the button is busy. *Page:* the paragraph on Busy advises `aria-disabled`, which stops nothing and fades the ring to 1.06 to 1; who refuses the second press; what a reset costs ([probe](../probes/recipe-did-it-take-second-press.mjs)).

**Skeleton, Empty, Spinner, Progress.** *Page:* a failed reading never reaches the sentence for an empty list, and the skeleton goes on failure too. **Kbd.** *Page:* who listens, and how a letter is turned off. **Icon.** *Page:* the stylesheet alone draws the sign; the script hides it from assistive technology or names it, and warns of a name it does not know ([probe](../probes/recipe-whose-value-lead.mjs)). Its *code* is a matter for the build, in the map's table.

## Not met

No recipe used the avatar, the card, the count, the divider, the meter or the tag. The map's rows are all there is about them.
