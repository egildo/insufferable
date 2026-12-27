# Review: four recipes about answers

[I may type one you have never stocked](../recipes/one-you-never-stocked.md), [One and a half](../recipes/one-and-a-half.md), [The day](../recipes/the-day.md) and [Is this written here](../recipes/whose-value.md), read against [the exit conditions](../../../docs/next/1-recipes.md) and [What good looks like](../orchestration.md#what-good-looks-like).

## Verdict

In all four the deciding fact is real, and a reader can choose between the alternatives. The faults are in the printed code, mostly in the moment *after* the case that was tested. Two of them change the person's answer without her asking, both in the first recipe. Repair those two, and the neighbour that still prints the listener this recipe warns against, before anyone builds from it.

What I call observed below I ran on the code printed in the recipes, in Playwright's Chromium 153, Firefox 155 and WebKit 26.6, alike in all three unless said. The steps are given so that the writers can add them to their own probes; I added no probe to the folder.

## Sound, leave alone

- I ran again the [printed code](../probes/recipe-one-you-never-stocked-printed.mjs), [the figures](../probes/recipe-one-and-a-half-trial.mjs), [the day](../probes/recipe-the-day-trial.mjs), [the month](../probes/recipe-the-day-month.mjs) and [whose value](../probes/recipe-whose-value-lead.mjs). All pass. The controls in the first and the last can fail, and fail for the right reason.
- [The long property name](../probes/recipe-whose-value-break-kit.mjs) still gives 35 px of 144. Its two failures are the finding itself.
- `2.000` jars: installed Chrome 159 in Italian sends the text `2.000`, so the server's digits-only check does stop it (observed). The recipe is right to rely on it.
- The strict list works inside the kit's combobox, and the reset line for the chips works (observed). The printed-code probe covers neither.
- Sources opened at the section and found to say what is claimed: implicit submission, `output` and its status role, `readonly`, `setProperty`, the range state, `isComposing` during composition, On Input in WCAG, GOV.UK on calendars, the `datalist` data for dates, and WebKit bugs 317127 and 324380. The one exception is below.
- Clearing with Escape is given as optional in the Authoring Practices, which is what they say. I found no guidance dressed as a requirement.
- The `textarea` that stays the answer, the constant sentence “unticked: 700 from `.name`”, the `min` on every date, and the table of what browsers do to `1,5`.

## Must

### Chips: after her own word the list stays open, and the next click adds a word she never chose

*Where:* one-you-never-stocked.md, “Several words”, `take()`.

Enter with no suggestion reached is not the element's key, so the element leaves its list open. `take()` then empties the field by script, and the old suggestions stay over the button.

*Observed:* type “c”, press Enter, then click the middle of “Add the batch”. The chips become “c” and “Mela cotogna”, and nothing is sent. The proof's row uses “Medlar”, which matches nothing, so its list was already shut.

*Repair:* close the list before emptying the field:

```js
field.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
field.value = ''
```

With that line the list is shut and the same click sends “c”; a suggestion still makes one chip (observed). Add the case to the probe, with the printed code as control. The kit's plan should hear of it too: Enter on a word of her own ought to close the list.

### The late list opens after Escape, and after the word has been sent

*Where:* one-you-never-stocked.md, “When the list comes late”.

The recipe's rule is that Enter commits and Escape closes. Here neither counts as an answer to the waiting question, so the list opens afterwards.

*Observed:* type “ch”; while “Still looking” stands, press Escape; the answer lands and the list opens. A click on the button now puts “Chinese quince” in the field and sends nothing. With Enter, on a page that sends by script and stays, “ch” is sent, the list opens, and the next click replaces her word. The stranger's note says Escape is safe here. That was true of the version before the script began to open the list.

*Repair:* let both end the turn. This held in the three engines:

```js
const stop = () => { turn++; said.textContent = '' }
field.form.addEventListener('submit', stop)
addEventListener('keydown', (event) => { if (event.key === 'Escape' && event.target === field) stop() }, true)
```

The last listener stands on the window because the recipe's own listener, on the document, hides Escape from the field while the list is shut. Say that in a clause: any other Escape listener in the app is hidden from in the same way.

### A command still runs when she only leaves the field

*Where:* one-you-never-stocked.md, “What was that command called?”; what-else.md, “The faster roads”.

This recipe says to listen with `onCommit`, because with a bare `change` a command typed in full runs on Tab. The page it sends the reader to prints the bare `change`, and points back here only for “what Enter means”. Whoever copies the markup gets the fault.

*Observed* on what-else's printed code: type “Print”, press Tab, and Print runs once and the dialog closes. With `onCommit` in its place, Tab runs nothing and Enter runs it once.

The claim is also weakly held. The last case of the printed-code probe uses `see`, so it passes whatever happens.

*Repair:* put `onCommit` in what-else's printed code and specimen. Turn the case into an `expect`, with the bare `change` as its control.

## Should

### One and a half: the script dies beside a neighbour's

*Where:* one-and-a-half.md, “The document”.

The script declares `const form` for the whole page. So does [Which of these?](../recipes/which-of-these.md). *Observed* with both on one page and one form renamed: the second script stops at a duplicate name, the slider has no figure, and 25 kg is accepted. “It said no” and “Did it take?” wrap theirs in braces and are safe.

*Repair:* braces round both scripts. Seven recipes use `id="batch"`, so these two also need different ids to share a page.

### One and a half: HTML does not send a weight to a text field

*Where:* one-and-a-half.md, “The proof”, last paragraph.

The [note cited](https://html.spec.whatwg.org/multipage/input.html#when-number-is-not-appropriate) is about things that are not strictly numbers, such as a credit card or a postal code (read). A weight is a number, and up and down arrows make sense for it. By that test HTML would accept a number field.

*Repair:* say so. The recommendation rests on what the browsers did to `1,5` and `1.234,5`, which is reason enough, and departs from the specification's rule of thumb.

### The day: when every Saturday is taken, the form sends no day

*Where:* the-day.md, “She is looking for it”.

*Observed:* with the four radios disabled, `required` has nothing to hold. The form is valid and sends nothing at all. With two free it is refused. A full month is an ordinary month.

*Repair:* one sentence. When no day is free, serve “No Saturday is free in November” and a way to December, without the button. The server refuses a form with no day.

### The day: after Back the month forgets the date

*Where:* the-day.md, third form.

*Observed* in Chromium: 10 December in the field, Save, Back. The field holds 10 December; the calendar shows November with no day chosen. Firefox and WebKit agree with the field. Two neighbours already read the value again at `pageshow` for this reason.

*Repair:* `addEventListener('pageshow', follow)` after the first `follow()`. With it the three engines agree (observed).

### The day: “taken” cannot be reached, and a neighbour says it should be

*Where:* the-day.md, same section; [Did it take?](../recipes/did-it-take.md), “Why is this grey?”.

One recipe disables the taken day. The other says to keep an unavailable thing reachable, with its reason. Neither mentions the other, and the first lists the cost among its unknowns.

*Repair:* give the fact that separates them. A radio is chosen by arriving at it with the arrows, and `aria-disabled` would not stop it from being sent (reasoned). So here `disabled` is right, and the price is that someone who only tabs and arrows may miss the word. If that matters, put the taken days in a sentence before the list.

### Chips: `required` on the hidden `textarea` stops the form in silence

*Where:* one-you-never-stocked.md, “Several words”.

The one-word forms are `required`, so a builder will write it here too. *Observed:* with it, type “Quin” and click the button. Nothing is sent, and the page says nothing. The browser judges the empty `textarea` before the `submit` listener can add the word, and cannot show a message on a hidden field.

*Repair:* say not to, and say who refuses an empty batch: the server, or a check in the `submit` listener after `take()`, with its words in `#chips-said`.

### Whose value: the kit's row does not say what it needs

*Where:* whose-value.md, “In the kit”.

The other recipes print the stylesheet and the scripts. This one uses `insufferable-icon` for the reset and names neither. Without `icon.js` the button is an empty box to the eye (reasoned).

*Repair:* the two lines, as in the-day.md, and the `fieldset` in the markup and not only in the sentence above it.

### Whose value: what the author's tools do has no source

*Where:* whose-value.md, “Touching ticks”, “Only read”, “Held while you ask me”.

Whether touching declares is a question put to the author, and its support is that both panes of the BelType studio do it. No file is named, nor for practical-pig. “Did it take?” shows the way: `undo()` in `app/pick.html`.

*Repair:* name the file and the function once for each.

## Could

- **one-you-never-stocked.md, first table.** “Enter on a suggestion: puts it in the field, sends nothing” is stated for the bare `datalist`. The unknowns say that no test could drive the browser's own list. Mark the cell as not tried.
- **one-you-never-stocked.md, “What the script changes”.** Its “(observed)” has no link. The evidence is in the [note on suggestions](../notes/map/answers-suggestions-in-time.md).
- **one-you-never-stocked.md, length.** Six tasks share the page, and the chips take the longest script. They would stand alone as a recipe, and the first half would then be read by those who need one word.
- **recipe-one-and-a-half-trial.mjs.** The table's Firefox cell for `2.000` is only printed. It is 2 on English and Italian pages, so it can be expected like the others.
- **whose-value.md, after Back.** Type “S” in `alt`, save, go Back, delete it: the box stays ticked, so `alt=""` is declared, a decoration nobody meant (observed). Without the journey it unticks itself. The script cannot tell a restored tick from one made by hand. A clause among the limits is enough.
- **whose-value.md, the held amount.** Its value is “131,04 €”, while One and a half keeps the unit in the label and refuses it in the field. Say that this is a passage of the bill, kept as printed, and not a measure.
- **whose-value.md, first form.** The rule being edited is posted to `/rules/name`, and its weight comes from `.name`. Name the rule in the heading, as the specimen does, so that the two are not taken for one.

## What was done

Every fault below was reproduced before its repair, except where the line says otherwise. The repaired code ran in Playwright's Chromium 153, Firefox 155 and WebKit 26.6. The new cases are in the probes named above, each with the old code as its control where there was one.

**Must**

- *Chips, the list stays open:* repaired with the line proposed, in the recipe and the specimen. The recipe now asks the kit to close the list on Enter.
- *The late list opens after Escape, and after sending:* repaired with the lines proposed. The recipe says why the listener stands on the window, and that the page's own listener hides a closed list's Escape from the app too.
- *A command runs when she only leaves:* the lead of [What else can I do with this?](../recipes/what-else.md) has put `onCommit` in that recipe. Here the case now fails by itself. It runs this recipe's `onCommit`, with the bare `change` as control, and no longer depends on the neighbour's page.

**Should**

- *One and a half, the script beside a neighbour's:* braces added, and the form is now `id="quinces"`. [Which of these?](../recipes/which-of-these.md) was mended by its own lead.
- *One and a half, what HTML says of a weight:* corrected. The recipe says that it departs from the specification's rule of thumb, and why.
- *The day, every Saturday taken:* added, with the case in the probe. The server refuses a form with no day.
- *The day, after Back:* the `pageshow` line is in the recipe and the specimen.
- *The day, “taken” cannot be reached:* the separating fact is stated, with a link to the neighbour. That an `aria-disabled` radio is chosen by an arrow and sent is now observed.
- *Chips, `required`:* the recipe says not to write it, and that the server refuses an empty batch. The other way, a check in the `submit` listener, is left out for length.
- *Whose value, what the kit's row needs:* the stylesheet and the `fieldset` are printed. `icon.js` is declined: the stylesheet alone draws the sign (observed, with the page without the stylesheet as control), and the button has its own name. [The long-name probe](../probes/recipe-whose-value-break-kit.mjs) reads this block, so its one line that picks out the row was adapted. It gives the same 35 px.
- *Whose value, the sources:* files and functions named, after reading them in BelType studio at `e744bef` and practical-pig at `aa04623`.

**Could**

- *The first table:* the cell says that the browser's own list was not tried.
- *“(observed)” without a link:* linked.
- *Chips as a recipe of their own:* declined. They rest on the listener, on `onCommit` and on the same deciding fact, and would have to repeat all three. The first table and the headings let someone with one word stop early.
- *`2.000` in Firefox:* now expected like the others.
- *Whose value, a tick after Back:* added to the limits, with a case in the probe.
- *The amount with its €:* explained in a sentence, with a link to One and a half.
- *The rule's name:* the first form's list now names it, `section.envelope > p.name`.
