# Values: slider, listbox, combobox, calendar

Four ways to give a value: slide to it, pick it from a list, type it with help, find it in a month. Two are the platform's own controls, drawn by us. Two have a script. All four want a change, and none asks an app to rewrite its markup.

Two causes return.

- **A mark made only with a ground disappears in forced colours.** That is the mode in which the system replaces a page's colours, as Windows does with its contrast themes. It drops grounds and shadows, and paints every border and outline, even one that was clear ([read](https://www.w3.org/TR/css-color-adjust-1/#forced-colors-properties)). The slider, the option about to be chosen and the chosen day are all marked by a ground. The cure is a clear stroke that shows only there, with no system colour named.
- **A key does more than its label says.** A second Enter on “Next month” chooses a date. An Enter meant for a suggestion sends the form.

**The edits are written out** in [`values.patch`](./values.patch), made against `cda1976`: stylesheets, tokens, modules, documents and pages. One further decision, what Escape does, is apart in [`values-escape.patch`](./values-escape.patch), which goes on top. With the first alone and with both, a copy of the kit built and its 108 tests passed (**observed**, Node's own runner). Each section names its part. If a hunk no longer applies, the section says what it must achieve.

**One probe holds the proofs**, [`element-values-lead.mjs`](../probes/element-values-lead.mjs). It builds the kit before and after, and every case states both answers, so it fails if a fault was never there. A second, [`tried-values.mjs`](../probes/tried-values.mjs), applies each section's own `git apply` line to a fresh copy and looks at what the last corrections touched. “All three” below means Chromium 153, Firefox 155 and WebKit 26.6 under Playwright, not installed browsers. Forced colours are emulated, and only in the first two. After building, `--built` holds the repository's own `dist/` to the plan. Before building that command fails, as it should: tried with the listbox.

**The order.** The slider first, and before the shared rule that removes the focus ring's clear outline in forced colours ([the note](../notes/elements/forced-colours.md)). The other three stand alone, the calendar too. The calendar is last, since no tool of the author's uses it.

**A rule for whoever draws a mark.** That shared rule erases every outline on an element that has no focus. So a mark of state must be a border. The slider's parts escape because the rule does not reach inside a control.

## Slider

**Change.** In forced colours its value cannot be seen. Ready.

### Case and evidence

She works in a contrast theme and sets a volume. Chromium draws an empty rounded box: no track, no thumb. Between 20 and 80, 4 pixels differ. Firefox keeps the thumb and loses the track (**observed**, probe). The box itself is the focus ring's clear outline, so once the shared rule takes that away, Chromium draws nothing at all (**observed**).

The map said *keep*. Its reason, that the platform does the work, holds for keys, value, name and target size ([the scout's note](../notes/elements/slider.md)). It does not hold for the drawing, which is ours.

Two statements of ours are also wrong. The document gives the thumb's contrast as 5.1 and 5.8 to one; it is 7.70 in light and 8.37 in dark (**observed**, [probe](../probes/element-slider.mjs)). The page shows a slider with a `datalist`, whose marks are not drawn and still pull the pointer in Chromium and Firefox ([the trial](../notes/elements/values-tried-1.md); WebKit never).

### Before and after

[See both](../sketches/slider.html). The track and the thumb each get a clear outline, drawn inwards. In forced colours the track becomes an empty tube and the thumb a full disc. The thumb of a disabled slider is an empty ring in Chromium and a disc in the system's grey in Firefox.

```css
&::-webkit-slider-thumb { outline-style: solid; /* the rest as it is */ }

&:enabled::-webkit-slider-thumb {
  outline-width: calc(min(t(insufferable.ins.slider.thumb.inlineSize), t(insufferable.ins.slider.thumb.blockSize)) / 2);
  outline-offset: calc(min(t(insufferable.ins.slider.thumb.inlineSize), t(insufferable.ins.slider.thumb.blockSize)) / -2);
}
```

The same is written for `::-moz-range-thumb`, always in a rule of its own, because a browser drops a whole rule when it does not know one of its selectors. The two tracks take `outline-style: solid` alone. In the tokens, `ins.slider.track` and `ins.slider.thumb` each gain `outlineColor` (`{ins.color.clear}`), `outlineWidth` (`{ins.ring.width}`) and `outlineOffset` (`{ins.ring.inset}`).

**Considered.** A clear border moves about 200 pixels in ordinary colours. A gradient in the text's colour leaves the thumb out in Chromium. `forced-color-adjust: none` would override the person's theme. A track filled whole hides the thumb's edge.

**Who pays.** Nobody: no pixel changes in ordinary colours, in all three, light and dark, at rest, hovered, focused and disabled (**observed**).

### Edits, in order

`git apply --include='*slider*' specs/006-next-key/elements/values.patch`

1. `tokens/slider.tokens.json` and `src/components/slider.css`, together.
2. `src/components/slider.md`: the example with its figure in an `output`, the ratios, forced colours, no `list`.
3. `dev/slider.html`: the `list` and the `datalist` go.
4. By hand, a line in `CHANGELOG.md` under *Unreleased*.

Leave `slider.component.kdl` alone: a clear stroke is nothing to draw. Run `pnpm figcraft --dry-run` and expect no change in the drawing. Leave `field.css` alone, which owns the ring.

### Proof and exit

`node specs/006-next-key/probes/element-values-lead.mjs slider --built`. In forced Chromium more than 100 pixels tell 20 from 80, with and without the shared rule, and more than 50 tell disabled from enabled. In ordinary colours the difference is 0. The control, a thumb one pixel narrower, is seen.

**Tried:** the case in Chromium and Firefox, light and dark, with and without the shared rule; ordinary colours in all three; where the example's figure stands. **Not tried:** a real contrast theme; WebKit in forced colours, which Playwright only pretends to draw.

**Unknown:** a real Windows theme. One look at `dev/slider.html` there settles it. **To undo:** revert the two files of step 1; nothing else reads the new tokens.

## Listbox

**Change, narrower than first planned.** A long option widens the page in Firefox, which two widths cure, and in Safari's engine, which is left alone and said so. Ready.

### Case and evidence

On a phone, a list holds “Cydonia oblonga, the common quince of the rose family, picked in October”. The whole page scrolls sideways.

| Width of `dev/listbox.html`, px | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| Window of 320, shipped | 320 | 333 | 579 |
| Window of 390, shipped | 390 | 403 | 579 |
| After | the window's | the window's | unchanged |

**Observed** ([the scout's probe](../probes/element-listbox.mjs)). The causes differ. Firefox does not know the width `stretch`, falls back on 100%, and adds the padding on top. WebKit lets the label's column grow to the longest option. A third declaration, `min-inline-size: 0`, holds it, and was dropped: WebKit does not wrap a chosen option and cannot scroll to its end, so the reader trades a page that scrolls for words she cannot reach (**observed**, [the trial](../notes/elements/values-tried-1.md)).

The second fault is in the words. In a list of several, one plain arrow or one letter replaces the whole set with one option, and so does a plain click. Only Chromium with our stylesheet keeps the set (**observed**, [phase 1's probe](../probes/answers-one-several-or-mixed.mjs); a click in WebKit could not be driven). The document says that the platform keeps the choice, and the page offers a list of several to copy.

### Before and after

[See both](../sketches/listbox.html), in Firefox. The first rule of `listbox.css` becomes:

```css
select:is([multiple], [size]:not([size='1'])) {
  box-sizing: content-box;
  max-inline-size: calc(100% - 2 * t(insufferable.ins.field.paddingInline));
  max-inline-size: stretch;
  min-inline-size: auto;
}
```

The first width is Firefox's, the second everyone else's. The last line undoes, for a list alone, what [the field's plan](./answers.md#field) gives every `select`: `min-inline-size: 0`. With both plans built and without that line, Safari's engine showed 302 px of a chosen option of some 560 and could not scroll to the rest, which is the fault this plan declined to make (**observed**, [`sweep-listbox.mjs`](../probes/sweep-listbox.mjs)). The field's token is the right one: `field.css` takes the border out of the padding, so the two together measure exactly that. No token is added.

For several, the document now says to use checkboxes in a `fieldset`, which may scroll. The page's form does so. `multiple` stays drawn, and the page's list of several says what an arrow does to it.

**Considered.** A script that keeps the set: it would have to replace the platform's own keys. A rule on the label: it would move every field.

**Who pays.** Nobody: a short list keeps its width and its height (**observed**, all three). Beside a text field at 320, Firefox's short list stood out of its squeezed label and now stays inside it.

**Remains.** A box that takes its width from the list (a table cell, an inline block, a float, an absolutely placed box) still grows with a long option in Firefox and Safari's engine, as shipped. Only Chromium wraps a chosen or focused option. Firefox too keeps it on one line and cuts it, with no way to scroll to its end (tried with the wheel); that is as it was in 0.5.5. The document says both this and Safari's case, and advises radio buttons for long options and checkboxes for several, whose words wrap everywhere.

### Edits, in order

`git apply --include='*listbox*' specs/006-next-key/elements/values.patch`

1. `src/components/listbox.css`: the rule, and the sentence in the header about several.
2. `src/components/listbox.md`: *Writes*, *Sends*, *Default*, *Keyboard*, *Without script*. The twelve headings keep their names and order, which `test/standard.test.ts` holds.
3. `dev/listbox.html`: *Variants*, *Composition*, *Events*.
4. By hand, a line in `CHANGELOG.md`.

Leave `field.css` alone, and the two drawings.

### Proof and exit

`node specs/006-next-key/probes/element-values-lead.mjs listbox --built`. The page is no wider than the window at 320 and at 390 in Chromium and Firefox; WebKit stays wide, and the probe says so.

**Tried:** the rows above in all three, and the leftovers. **Not tried:** a click in WebKit on a list of several.

**Unknown:** a real phone, which draws its own picker. **To undo:** revert the rule. **Would change the plan:** Firefox learning `stretch`, which makes the first width needless, or WebKit wrapping a chosen option. Then `min-inline-size: auto` goes, and the field's rule holds the list too.

## Combobox

**Change.** Keys meant for the list reach the form, the word or a field that is held. Ready, and so is what Escape does, ruled on 27 December.

### Case and evidence

She types “ch”, presses Down to “Champion”, and at that moment the list arrives again from the server. She presses Enter. The form is sent with “ch” (**observed**, all three).

| She does | Shipped | After |
| --- | --- | --- |
| Enter, the reached option redrawn under her | sends her half word | chooses the option |
| Enter, the reached option gone | sends her half word | closes the list, sends nothing |
| Enter, no option reached | sends, and the list stays open | sends, and the list closes |
| The app empties the list and fills it when the answer comes | an empty box meanwhile | nothing to see meanwhile, then the answer |
| Enter that ends a composition, as in Japanese | may choose an option | is the input method's |
| Control with Enter, Shift with Down | is taken | is the page's, and the field's |
| Down and Enter in a `readonly` field | changes the value | changes nothing |
| Types after the app moved the element elsewhere | an old list | the new one |
| Reads a line of the app's among the options, in Firefox | nothing | the line, not counted |
| Looks for the option Enter will choose, in forced colours | no mark at all | a box round it |

**Observed** in this plan's probe and in the scouts' two, for [the keys](../probes/element-combobox-keys.mjs) and for [the marks](../probes/element-combobox-marks.mjs). Composition was driven for real in Chromium only.

The example in the document has a fault of its own. `empty="No matches"` lies over the button below it, and three clicks on the button send nothing.

### Before and after

[See both](../sketches/combobox.html), for the mark and for the example. The markup an app writes does not change. An empty list is hidden and stays open, so that a refreshed one comes back ([the trial](../notes/elements/values-tried-2.md) found that shutting it lost the answer). The active option gets a clear border, which takes its width from the padding, so nothing moves. In the tokens, `ins.combobox.option` gains `borderColor` (`{ins.color.clear}`) and `borderWidth` (`{ins.border.2}`).

A choice still sends `input`, then `change`, on the field.

**The document** now shows `results="Results: {n}"`, which is right for one and for many, and a hint under the field in place of `empty`. It says what each key does, that a disabled option may carry a message, that `autocomplete` is overwritten, and that the browser sends `change` too when she leaves a word she typed. A choice has `event.isTrusted` false.

**Considered, and not built.**

- *A list that opens by itself* when a late answer arrives. It opened in five wrong situations, among them after the form was sent.
- *An event of its own for a choice.* The platform's two are enough for the one app that listens.
- *Clearing the roles when the element is removed.* No app is known to remove it and keep the field. The document says what stays.
- *An outline for the active option.* The shared rule for the ring erases it (**observed**).

**Who pays.** Tabularius, the one app that uses it. If she presses Enter while “Reading the record…” is shown, the list closes, and the results appear only when she types or presses Down. Nothing is sent either way. One Enter may also seem to do nothing: the one pressed just after the option she had reached was taken away.

### Escape, for the author

**Ruled 27 December:** it closes the list and nothing more, as below.

As shipped, Escape closes the list, and a second Escape empties the word. In a dialog that second press is meant for the dialog, and it destroys what she typed instead.

I recommend that Escape close the list and nothing more. The [Authoring Practices](https://www.w3.org/WAI/ARIA/apg/patterns/combobox/#keyboardinteraction) make the clearing optional (**read**). In a `type="search"` field Chromium and Firefox clear it themselves, and that stays. The cost is that a person who relied on two presses to empty an ordinary field selects the text instead. `ComboboxState.hasText` and `ComboboxAction.clear` leave `keys.ts`, both exported types.

Everything else holds without `values-escape.patch`, should it have to come out.

### Edits, in order

`git apply --include='*combobox*' --include=src/keys.ts --include=test/keys.test.ts --include=dev/index.html specs/006-next-key/elements/values.patch`

1. `test/keys.test.ts`, seen to fail, then `src/keys.ts`.
2. `src/components/combobox.ts`.
3. `tokens/combobox.tokens.json` and `src/components/combobox.css`, together.
4. `src/components/combobox.md`, `dev/combobox.html`, `dev/index.html`.
5. On the author's yes, `git apply specs/006-next-key/elements/values-escape.patch`, and a dated ruling in `decisions.md`.
6. `git apply specs/006-next-key/elements/values-reached.patch`, from the second round. **The reached option was remembered by its place, and its value was kept in `data-value` on our own `li`.** Replace the whole `datalist` with one of the same id, as a page drawn by a server does: the open list went on showing *Apple*, and Enter wrote *Plum*. A shorter list threw an error ([review](../reviews/5-before-phase-3.md#1-enter-can-choose-a-word-that-was-never-offered), observed in all three). Now a changed option and a changed list take one path. The option she reached stays reached if it is still there, by its value and its words; if not, nothing is reached and Enter does nothing once. The data attribute goes, since those names are the app's.
7. By hand, a line in `CHANGELOG.md` that names what Enter does with no option reached, and Escape if it changed.

`src/keys.ts` and its test need one owner at a time. The [keyboard note](../notes/elements/keyboard.md) proposes one shared test for keys that are not ours. If that lands first, the three lines that begin “Not the element's” in `#onKeydown` use it, and must still return Shift with an arrow to the field and take Alt with Up and Down. Leave the two drawings alone.

### Proof and exit

`node specs/006-next-key/probes/before-phase-3.mjs combobox`: seven ways the list can change under a reached option, each for changed options and for a changed list, by Enter and by click. Then `node specs/006-next-key/probes/element-values-lead.mjs combobox --built`, with `--without-escape` if that was refused. It fails as shipped on every row it holds. In forced colours more than 1,000 pixels tell the active option, with and without the shared rule. In ordinary colours no pixel changes. Composed with whole pages, four earlier probes still pass ([suggestions in time](../probes/answers-suggestions-in-time.mjs), [one you never stocked](../probes/recipe-one-you-never-stocked-strict.mjs), [which of these](../probes/recipe-which-of-these-trial.mjs), [one and a half](../probes/recipe-one-and-a-half-trial.mjs)). One, [`recipe-one-you-never-stocked-printed.mjs`](../probes/recipe-one-you-never-stocked-printed.mjs), fails only in its controls, which assert the faults repaired here; its owner removes them.

**Tried:** every row of the table and Escape, in all three, the four probes and the fifth's controls against the final patches. **Not tried:** a real input method beyond Chromium's imitation.

**Unknown:** what installed Safari reports on the Enter that ends a composition, and what a screen reader says when the list is redrawn. **To undo:** revert the files; no app has to change back.

## Calendar

**Change, small and last.** A second Enter on “Next month” chooses a date nobody looked at. Ready, though no tool uses the calendar yet.

### Case and evidence

She wants a day in January, so she presses Enter twice on “Next month”. The first press turns the month and moves the focus to a day. The second chooses that day. The value goes from 12 November to 27 December, today when it was run (**observed**, all three; Space too).

- She walks with the arrows to the 19th, leaves with Tab and comes back. The focus is on the 12th.
- In forced colours Chromium puts the same box round every day. The chosen day and today cannot be told from the others (**observed**, 0 pixels).
- The document says there is nothing to see without the script. In truth what an app writes inside is seen, and then erased, even a date field with a date in it.

### Before and after

[See both](../sketches/calendar.html), for the marks.

| Focus and value | Shipped | After |
| --- | --- | --- |
| Enter twice on “Next month”, from November | 27 December chosen, focus on it | January shown, value untouched, focus on the button |
| Down, Tab, Shift+Tab, from the 12th | the 12th | the 19th |

In the module, drawing the month again gives the focus back to the part of the heading that had it. A day that takes the focus takes the tab stop with it. In the stylesheet only a marked day has a border (today a fine one, the chosen day a clear one twice as thick), and only the focused day has an outline, so the marks do not wait for the shared ring rule. `ins.calendar.day.selected` gains `borderWidth` (`{ins.border.2}`).

**Considered.** [The scout's patch](../notes/elements/calendar.patch) also keeps the heading's own node, and stops an unavailable day from sending its command. The first costs 21 lines for an announcement nobody has heard. The second is a question for the whole kit, since the tabs do the same. The document tells the app to look at `source.ariaDisabled`. A year still moves without asking the app, and the document says so.

**Who pays.** An app that coloured the border of every day by its token would see it on the marked days only. None was found. In ordinary colours nothing to see changes, for a chosen day, today, both at once, a day out of range, and under the pointer or the focus (**observed**: at most a pixel, or one step of one colour channel).

**The document** gains the calendar beside a date field, with the script that joins them, from [the recipe](../recipes/the-day.md). The field stays outside and holds the answer.

### Edits, in order

`git apply --include='*calendar*' specs/006-next-key/elements/values.patch`

1. `src/components/calendar.ts`.
2. `tokens/calendar.tokens.json` and `src/components/calendar.css`, together.
3. `src/components/calendar.md` and `dev/calendar.html`.
4. By hand, a line in `CHANGELOG.md`.

Leave `dates.ts`, `table.css` and `button.css` alone, and the two drawings: `calendarday.component.kdl` already says that today's border is not drawn there.

### Proof and exit

`node specs/006-next-key/probes/element-values-lead.mjs calendar --built`. It holds the two rows above, Page Down, Shift with Page Up and the walk past a month's end, which must not move, and the marks in both modes. [The recipe's probe](../probes/recipe-the-day-month.mjs) still passes.

**Tried:** the two rows, the other keys and the marks, in all three (forced colours in two). The example in the document ran as written in [the trial](../notes/elements/values-tried-2.md). **Not tried:** the example again after its sentence about `reset` was added.

**Remains.** In forced colours a day out of range looks like the others, as every unavailable control in the kit does. **Unknown:** what a screen reader says when a month button keeps the focus and the month changes. **To undo:** revert the files. **Would change the plan:** one rule for whether an unavailable control sends its command.
