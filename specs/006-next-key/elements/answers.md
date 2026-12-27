# Answers: field, choice, segmented, choices

A person gives an answer and moves on. The map asked this family mostly for sentences, and most of the work is still prose. But four faults are in the stylesheets, and they are of one kind: the answer is there and cannot be seen. A season runs off a phone. A choice is cut away at the edge of a pane. A refused question looks like a sound one. In forced colours a switch that is on looks like one that is off.

**The edits are written out** in [`answers.patch`](./answers.patch), made against `cda1976`: rules, tokens, documents and pages, word for word. Each section names its part. The four parts share no file, so they can be built apart and in any order. Applied to a fresh copy, the kit built and its 108 tests passed (**observed**). If a hunk no longer applies, the section says what it must achieve. Each section also gives its line for `CHANGELOG.md`, which goes in by hand, since other plans write there too.

**One probe holds the proofs**, [`element-answers.mjs`](../probes/element-answers.mjs). It takes the rules from the sketches and compares them with the sheet of today. After `pnpm build`, run it with `--built`, which holds the kit's own sheet to the plans. Name the parts you built, as in `--built segmented choices`; with no name it holds all four. Add `--ring` once the rule for a refused control stands. On today's sheet the first fails, as it should; on the patched copy both passed (**observed**). “All three” means Chromium 153, Firefox 155 and WebKit 26.6 under Playwright. *Forced colours*, the mode in which the system replaces a page's colours with its own, is emulated, in the first two only. No real contrast theme, installed browser or screen reader was tried.

**Two people built the plans from this page**, with probes of their own: [field, choice and the refused control](../notes/elements/answers-tried-1.md), [segmented and choices](../notes/elements/answers-tried-2.md). Everything held. They found one selector that reached too far, corrected here, and two prices, written below under “Who pays”.

## What the four share

**In forced colours, the platform draws what we had hidden.** The switch is a checkbox and the segment a radio button, and the browser knows how to draw both there. So each gets its native mark back. This names no system colour and invents no shape, so it need not wait for the ruling on either. [The property's mark](../notes/elements/properties.md) has the same cure. The chosen tab and the current page have no native mark to go back to, and take [the underline](./places.md).

**A refused control must not look like the focused one.** [The ring's rule for forced colours](../notes/elements/forced-colours.md) removes every ring but two: that of the focus, and that of a refused control. In Firefox these are the same picture. Focus on a refused field then changes no pixel (**observed**). One more rule in the same place tells them apart, for field, checkbox, radio button and switch alike:

```css
/* in ins.last, inside @media (forced-colors: active) */
:not(:focus-visible, :has(:focus-visible)) {
  outline-style: none;
}

:is(input, select, textarea):is(:user-invalid, [aria-invalid=true], [role=radiogroup][aria-invalid=true] [type=radio]):not(:focus-visible) {
  outline-style: dashed;
}
```

The group's mark reaches its radio buttons and nothing else. With `*` in that place, as first drawn, a sound text field beside them, “Another way: which?”, was dashed as well (**observed**, both engines).

Dashed is refused; solid is the focus. The first rule no longer needs its exception for refused controls. A refused control in focus wears the solid ring, as a checkbox does in ordinary colours, and its words say the rest. The scout's cure, an edge of 3 px, also works and keeps both marks at once, but only on a field, and with sums on its padding.

This rule is **waiting on** two things: the [ring's rule](./shared.md#the-focus-ring-in-forced-colours), which must be built first, and the author's look at the shape. [The button's scout](../notes/elements/button.md) tried a dashed *edge* for “unavailable”. One shape cannot mean both. I would keep it for refused, since a refusal asks for something to be done. Its place is the [shared plan's](./shared.md#a-refused-control-in-that-mode) `src/last.css`, in the layer `ins.last`. Both rules were tried in a layer after `ins.components`, on the built sheet (**observed**). Nothing else in this file waits.

## Field

**Change.** A long option widens the page, and our example forms teach three mistakes. Ready.

### Case and evidence

“Which season?” On a phone the list holds one long answer, “Late autumn, after the first hard frost, …”. In a box of 320 px the select is 562 px wide in Firefox and 568 in WebKit, and the page scrolls sideways. Chromium keeps it inside (**observed**, [probe](../probes/element-field-drawn.mjs)). In a box of 180 px, text fields, a `textarea` and a file input pass the edge too. [`dev/field.html`](../../../dev/field.html) says that the field narrows to its box, and there it does not.

The forms in [`dev/demo.html`](../../../dev/demo.html) and [`examples/app/index.html`](../../../examples/app/index.html) are copied most:

- “The pantry holds 20 kilograms at most” is an error written into the markup. She types 5, and the red edge stays.
- The weight is a number field, where [1,5 may be sent as 15](../recipes/one-and-a-half.md#the-proof).
- No field has a `name`, so Add sends nothing. The example in [`field.md`](../../../src/components/field.md) has none either.

The map calls the second page “the starter”. The page that `insufferable init` writes has no field, and nothing to repair.

### Before and after

[See both](../sketches/field.html). In [`field.css`](../../../src/components/field.css) the field's rule gains two declarations, and the file input, which that rule leaves out, gets the same two:

```css
input[type=file] {
  min-inline-size: 0;
  max-inline-size: 100%;
}
```

The first lets the label's grid shrink the field, the second stops it at the box. Either alone fails inside a label.

The weight becomes a text field with a true hint and no error. It has no upper limit, since that would need the recipe's script:

```html
<label>Kilograms <input name="kilograms" inputmode="decimal" pattern="[0-9]+([.,][0-9]{1,2})?"
  title="Digits, and at most two decimals" value="12.5" aria-describedby="decimals"></label>
<small id="decimals">With at most two decimals: 1.5 or 1,5.</small>
```

`field.md` gains a `name` and a hint in its example, and sentences on the hint, the measure, `readonly`, the width, and who takes an error away. In the same forms, “Remind me to use it” becomes a checkbox, for the reason given under [Choice](#choice).

**Who pays.** In a table with no room to spare, a field *inside its own label* gives way to the prose beside it: from 197 px to 89 in Chromium, 224 to 97 in Firefox, 224 to 83 in WebKit (**observed**). The scouts had not met this. A field named by `aria-label`, as in a cell it usually is, keeps its width. The document says so.

In a row that cannot wrap, fields now shrink instead of running past the edge. With a date, a select and a long button in 200 px, the date falls from 162 px to 35 and the select from 101 to 31 in Chromium, much the same in Firefox. WebKit squeezes the date to 26 already (**observed**). Neither picture is usable, and the cure is the page's: let the row wrap. The document says so. A search field beside its button gains, since it now fits.

The app receives `1,5` as it was typed, and must read the comma. `field.md` says so.

**Considered.** Limiting the rule to fields inside a label misses a bare select, one named by `for`, and the combobox (**observed**). Keeping the shrinking to labels, and only the limit elsewhere, spares the date in that row, but lets a bare field run past a narrow grid: by 17 px in Chromium, 44 in WebKit, 382 in Firefox (**observed**). A button in place of the file input needs a script and gains only its look, so the document gives it one sentence.

### Edits

`git apply --include='*field*' --include=dev/demo.html --include=examples/app/index.html specs/006-next-key/elements/answers.patch`

The page first, with a long select and a file input in its narrow box; then the sheet, the document and the two forms. No token changes. Leave [`listbox.css`](../../../src/components/listbox.css) alone. Its list is also a `select`, so `min-inline-size: 0` reaches it, and in Safari's engine that cuts a chosen option with no way to read its end. [Its own plan](./values.md#listbox) takes the declaration back with a rule that outranks this one. Build both before a release; between the two, that fault is there.

### Proof and exit

The sketch holds a box of 320 px and one of 180: nothing may pass either, in all three. The control is a field in a table cell with no label, which must keep its width. `--pages` compares every control on the pages of `dev/` at 320 and 1280 px, with the four plans at once: only `dev/field.html` and `dev/segmented.html` change, and in WebKit the listbox (**observed**; the density and shadow pages draw themselves late and are left out). Stop when `--built field` and `pnpm test` pass. To back out, revert; nothing rests on it.

For the changelog: **A field stays in its box.** A select with a long option no longer widens a phone's page in Firefox and WebKit, and a file input keeps the same rule. In a row that cannot wrap, fields now shrink instead of running past its edge.

## Choice

**Change.** A refused group shows nothing, a switch loses its thumb in forced colours, and our pages use a switch for what waits. Ready.

### Case and evidence

**“It said no. Which question?”** The server sends the page back with `aria-invalid="true"` on a `fieldset role="radiogroup"`, as [the recipe](../recipes/refused-and-corrected.md#the-document) writes it. The refused field beside it turns red, and the radio buttons stay as they were (**observed**, all three, [probe](../probes/element-choice-refused.mjs)). When the *browser* refuses the same question, it marks each radio button and the kit rings them all. So one refusal has two looks, and one of them is nothing.

**“Is it on?”** The thumb is a gradient, and forced colours paint none. On and off differ by no pixel (**observed**, both engines).

**“Does it need Save?”** Nothing in the document says when to use a switch. “Remind me to use it” stands in a form with Add, and “In season” beside Search. Both wait for a button. No standard says that a switch acts at once; that is [our convention](../recipes/which-of-these.md#the-proof), so our document must say it.

### Before and after

[See both](../sketches/choice.html). The mark on the group is spelled in [`choice.tokens.json`](../../../tokens/choice.tokens.json), where `ins.checkbox` gets its own word for refused. The build writes the selector, and the sheet does not change:

```json
"$extensions": { "com.toghen": { "css": { "parts": { "validity": {
  "invalid": ":is(:user-invalid, [aria-invalid=true], [role=radiogroup][aria-invalid=true] [type=radio])"
} } } } }
```

Both refusals are now the same picture, to the pixel. A checkbox or a text field in the same group stays as it was. The radio button in focus keeps the accent's ring.

In [`choice.css`](../../../src/components/choice.css), last inside the switch's rule:

```css
@media (forced-colors: active) {
  appearance: auto;

  &:dir(rtl) {
    scale: none;
  }
}
```

The switch is then the platform's checkbox, ticked when it is on. It keeps its size, its place and the role `switch`. Without the second part the tick is mirrored in Arabic.

`choice.md` gains “Use a switch for what takes effect at once, outside a form. What waits for a button is a checkbox.” It also says where a refused group is marked, and that an `aria-disabled` box still turns. On the page, “In season” becomes a checkbox and the refused radio button stands in a marked group.

**Considered.** *One edge round the question* instead of a ring round each answer. The scout preferred it, because three red squares may read as three errors. I did not follow, since the browser's own refusal would keep its rings and the two looks would remain. If the author prefers the edge, it must replace the rings in both cases. *A thumb drawn with a border* keeps the switch's look in forced colours, but is weaker than the tick.

**Who pays.** A page that marks a radio group and draws its own red now has both. No app was found that does. *Checkboxes* have no such group: ARIA has no role for one that takes the mark, so it goes on the boxes, where today's rule already draws it.

### Edits

`git apply --include='*choice.*' specs/006-next-key/elements/answers.patch`

The page, the tokens, the sheet, the document. Leave the drawings of the checkbox and the switch alone: neither shows a refusal. The part is respelled for `ins.checkbox` only, so nothing else that can be refused is touched.

### Proof and exit

The probe expects both radio buttons ringed by the group's mark, no difference between the two refusals, and a sound group as the control. In forced colours it turns one switch in place, and expects a difference, the same size and role, and the same tick right to left. Stop when `--built choice` and `pnpm test` pass. [The scout's probe](../probes/element-choice-refused.mjs) will then fail where it says that nothing is drawn, which is right. To back out, revert the token file or the sheet, separately if need be.

For the changelog: **A refused question shows on its answers.** `aria-invalid="true"` on a `fieldset role="radiogroup"` rings its radio buttons, as the browser's own refusal does. **A switch tells on from off in forced colours,** where it is the platform's checkbox.

## Segmented

**Change.** In a narrow pane the last choices are cut away. In forced colours no choice is marked. Ready; the second row is worth the author's look.

### Case and evidence

“Hand them back as ids.” practical-pig offers Names, Lines, CSV, Refs and Ids in a side pane. In 207 px, which is that pane at its smallest by the kit's own tokens (**reasoned**; the app was not run), “Refs” is half gone and “Ids” is wholly outside (**observed** in a stand-in, all three, [probe](../probes/element-segmented.mjs)). The arrows still reach it; a pointer cannot. Three German words do the same in 296 px. So “keep the words short”, which the map proposed, is not enough.

In forced colours the chosen segment has no mark at all (**observed**, both engines).

### Before and after

[See both](../sketches/segmented.html). In [`segmented.css`](../../../src/components/segmented.css):

```css
fieldset.segmented {
  flex-wrap: wrap; /* the rest as it is */
}

:is(td, th) fieldset.segmented {
  flex-wrap: nowrap;
}
```

A segment that does not fit takes the next row, whole. **The second rule is not optional.** The scout found “List | Grid” unchanged by the first, but had compared the sizes of the segments and not their places. In the table of [`dev/segmented.html`](../../../dev/segmented.html) the first rule alone puts List *over* Grid, in all four groups at 320 px and in one or two of them even at 1100 (**observed**, all three). A crowded table takes the narrowest width a cell will bear, and a group that may wrap bears one segment. An earlier attempt, breaking the words, [failed on that same table](../../../decisions.md#ultramarine).

In forced colours the circle we hide comes back, last inside the rule for the inputs:

```css
@media (forced-colors: active) {
  position: static;
  appearance: auto;
  opacity: 1;
}
```

The chosen segment has the platform's dot. A disabled group greys its radio buttons; its words stay in the text's colour, as today (**observed**, both engines). Each segment grows by 24 px, which the wrapping absorbs. The focused segment is ringed as well as the group.

`segmented.md` gains two sentences. One segment is `checked` in the markup, since an empty control that is refused shows nothing, and a reset goes back to that one. Where the segments do not say what is asked, as Record and Shadow in tabularius do not, the page writes the question beside them and names the group by it, with `aria-labelledby`.

**Who pays.** Long segments. “By the day the crate came in” and “By grower” used to stand side by side in 200 px, on two lines each. Now one stands over the other. A second row is ragged, and nothing separates it from the first.

**Considered.** *Hyphens* need a language and a dictionary, and do nothing for five short words. *Filling the rows* widens groups that fit. *An underline* for the choice, as on tabs, is visible and adds no width, but gives a disabled group no mark at all. *Leaving it to the app* costs practical-pig one line, `#fmts { flex-wrap: wrap }`. That is the way out if the author dislikes the second row; the rest of the plan stands without it.

### Edits

`git apply --include='*segmented*' specs/006-next-key/elements/answers.patch`

The page, with the five words in its narrow box; the sheet; the document. No token and no drawing changes. A refused look is not built, and the document says so: neither of the two tools that use the control can have it refused.

### Proof and exit

The probe expects no clipped segment in the sketch's four boxes, and List beside Grid in all four groups of the page's table at 320 and 1100 px. The control is the first rule alone, which must fail there. In forced colours it chooses a segment in place and expects a difference. Stop when `--built segmented` and `pnpm test` pass. A single word longer than the group is still clipped, and the document keeps saying so. To back out, revert the sheet.

For the changelog: **A segmented control loses no choice in a narrow pane.** A segment that does not fit takes the next row, except in a table cell. In forced colours each segment shows its radio button, so the choice is marked.

## Choices

**Change**, small. A long selector widens the pane, and a disabled row is only half grey. The document denies what is already built. Ready.

### Case and evidence

“Amend all of these.” Each row says what it reaches, often as a selector. `section.paragrafi_introduttivi_della_sottosezione` has nowhere to break, and in 240 px it stretches the group to about 460 (**observed**, all three, [probe](../probes/element-choices.mjs)). The scout made up that name, but underscores in class names are ordinary. In a disabled row the title and count are grey and the description is not, though [`choices.md`](../../../src/components/choices.md) says “disabled, grey”.

“Take the notes and the figures with it.” Rows of checkboxes are drawn, tinted, ringed and sent as rows of radio buttons are (**observed**, all three). The document lists them under *Not built*.

### Before and after

[See both](../sketches/choices.html). In [`choices.css`](../../../src/components/choices.css) the description's rule gains `overflow-wrap: anywhere`, and one rule follows it:

```css
& > label:has(> input:disabled) > small {
  color: inherit;
}
```

The document, the page, the specification, the manual and two token descriptions now say radio buttons *or* checkboxes. The page shows both.

**Who pays.** Rows squeezed by something beside them. Next to prose in 360 px the group goes from 163 px to 150, and `#riepilogo-s1-p2`, which used to break after its first hyphen, is cut inside the word: `#riepilog`, `o-s1-p2` (**observed**, all three). The rule lowers the narrowest width the group will bear, and the prose takes the difference. In a pane of their own, as on `dev/choices.html`, only the long name changes. Whether any app sets something beside its rows is unknown. `break-word` with no floor under the group was tried and is worse: the floor falls to 56 px ([probe](../probes/tried-answers-2c.mjs)). I keep the rule, since a pane that widens costs more than an ugly break.

**The row keeps its long name.** The map proposed to name it by its title. The name today is “By name #riepilogo-s1 p 4”: title, description, count. That is long, true, and begins with the visible title. Naming by the title costs three ids in each row, and one mistyped `aria-describedby` loses the explanation in silence (**observed**, Chromium's tree). The document asks for the telling words in the title instead. I would change this if someone listening to the rows found them tiring.

**Left alone.** A row with `aria-disabled` is not grey and can still be chosen. No app uses one, and [an unavailable answer is `disabled`](../recipes/the-day.md#she-is-looking-for-it). In forced colours the native mark already tells the chosen row.

### Edits

`git apply --include='*choices*' --include='*choicerow*' --include=specs.md --include=manual.md specs/006-next-key/elements/answers.patch`

The page, the sheet, the token descriptions, the documents. In the drawing, [`choicerow.component.kdl`](../../../src/components/choicerow.component.kdl), only the comment on what is not drawn changes: a row with a checkbox, and the grey description. Draw them when a design needs them.

### Proof and exit

The probe expects the group within 240 px and the disabled row in one grey. The control is a group of ordinary checkbox rows, whose size must not change. Stop when `--built choices` and `pnpm test` pass. To back out, revert; nothing rests on it.

For the changelog: **Choice rows keep to their pane.** A selector with no place to break is broken, and a disabled row greys its description too. Rows of checkboxes, already drawn, are documented.
