# Review: four recipes about places, passages, refusals and choices

[A place, an answer or a view](../recipes/place-answer-or-view.md), [Show me all of it](../recipes/all-or-one-part.md), [It said no](../recipes/refused-and-corrected.md) and [Which of these?](../recipes/which-of-these.md), read against [the exit conditions](../../../docs/next/1-recipes.md) and [What good looks like](../orchestration.md#what-good-looks-like).

## Verdict

Each recipe decides on one real fact, and a stranger can choose with it. The recommendations stand. Taken one at a time, the printed code mostly does what it says. It fails where two recipes meet, which is where a builder will work: the same form is both a choice and something refused, and the same tabs both remember and are linked to. Three faults mislead a builder and should be repaired first.

What I call observed I ran on the code printed in the recipes, in Playwright's Chromium 153, Firefox 155 and WebKit 26.6, alike in all three unless said. I added no probe to the folder; the steps are given so that the writers can add them to theirs.

## Sound, leave alone

- I ran again, and all pass: the [choices](../probes/recipe-which-of-these-trial.mjs); the place's [markup](../probes/recipe-place-answer-or-view-lead.mjs), [breaks](../probes/recipe-place-answer-or-view-break.mjs), [trial](../probes/recipe-place-answer-or-view-trial.mjs) and [kept page](../probes/recipe-place-answer-or-view-kept.mjs); the part's [lead](../probes/recipe-all-or-one-part-lead.mjs), [breaks](../probes/recipe-all-or-one-part-break.mjs) and [late script](../probes/recipe-all-or-one-part-late.mjs); the refusal's [specimen](../probes/recipe-refused-and-corrected-specimen.mjs), [Back](../probes/recipe-refused-and-corrected-back.mjs), [date](../probes/recipe-refused-and-corrected-date.mjs), [server](../probes/recipe-refused-and-corrected-server.mjs) and [pair](../probes/recipe-refused-and-corrected-pair.mjs). The controls I read are real ones.
- Chromium's uneven reload is told honestly. My run gave 5 of 10 on the tall page left at the passage, and 0 of 10 at the top.
- Sources opened at the section and found to say what is claimed: `a` and the disabled link in ARIA in HTML, `aria-current`, the focused area, the revealing algorithm, Find, the exclusive `details`, GOV.UK on tabs, accordions and error messages, `aria-invalid` on `radio`, `group` and `radiogroup`, WCAG's explanation of error identification, the `Auto` button, the `switch` role, and labels for landmarks.
- I found no guidance from the Authoring Practices dressed as a requirement. The names of the two `nav`s are called advice, which is right.
- The three questions that open the first recipe, the five arrangements measured in the second, the table of who knows in the third, and “remember what the person chose” in the fourth.

## Must

### The lines that remember a tab open a tab the app has refused

*Where:* place-answer-or-view.md, “With the kit: tabs, and an address that remembers”, the `command` listener.

The kit promises that an app may cancel `--select` and keep the choice ([Sends](../../../src/components/tabs.md#sends)). The printed listener does not ask whether it was cancelled. It writes the address, `hashchange` follows, and `follow()` selects the tab.

*Observed:* the printed strip and lines, with a capturing listener on the document that cancels the command from By date. Press By date: it comes to the front, and the address reads `#order=date`. Without the lines, By variety stays. The same fault was repaired for a disabled tab, and this is its other half.

*Repair:* begin the condition with `!event.defaultPrevented &&`. With it By variety stays (observed). Add the case to the break probe.

### Two recipes on one form leave “choose one” beside a chosen answer

*Where:* which-of-these.md, the script; refused-and-corrected.md, “The change” and “What breaks it”.

The refusal script judges again at `input`. The choices script writes Variety at `change`, which comes after `input`, and sends nothing of its own.

*Observed,* with the printed form, script and refusal script on one page. Choose Vranja, then Spring: Variety empties. Press Save: it is refused, with its reason. Choose Autumn: Vranja returns, and the red mark and “Please select an item in the list” stay beside it until something else in the form changes.

*Repair:* in which-of-these, after `offer()` in the season's listener, add `variety.dispatchEvent(new Event('input', { bubbles: true }))`. The mark and the words then go (observed). In refused-and-corrected, add to “What breaks it”: a value written by a script sends no `input`, so send one with it. [Did it take?](../recipes/did-it-take.md#what-breaks-it) already gives that advice for its own reason.

### The printed `fetch` code and Did it take? cannot be joined as printed

*Where:* refused-and-corrected.md, “An app that sends by `fetch`”; did-it-take.md, “The document” and “What the server does”.

Each recipe sends the form from its own `submit` listener, and the two speak differently. One reads a 422 as plain text about Name. The other expects JSON with `words` and `key`, and never says which field is meant. It mentions neither `refuse` nor the `FormData` it needs. Refused-and-corrected hands over the wait and the lost reply, and nobody receives them.

*Observed:* the printed `fetch` code, double-clicked, sends two requests. Given the other recipe's reply, it writes `{"words":"That name is taken."}` under Name. That a page with both listeners would send each press twice is reasoned.

*Repair:* choose one reply for the study, for example `{ field, words, key }`. Print the joined listener once, in Did it take?, with `refuse(form.elements[reply.field], reply.words, sent)`. In refused-and-corrected keep only the call to `refuse` and the reason for its third argument, and say that the listener around it is unguarded.

## Should

### “Do not write the first date into the second's `min`” rests on a fault its own probe avoids

*Where:* refused-and-corrected.md, last paragraph of “The document”.

The date is emptied only when `min` is rewritten at every `input`, even unchanged. [The cited probe](../probes/recipe-refused-and-corrected-date.mjs) has a third case, written only when it changes, and there Chromium keeps the date (observed, rerun). The builder is told that the way is closed when one comparison opens it.

*Repair:* say that writing it at every `input` empties the date, and that writing it only when it changes does not. Then give the reasons that remain: the words are the browser's, and between numbers the steps move.

### Observed, but only printed

These claims are marked observed and rest on a `see`, so their probes would still exit 0 if the opposite happened. What I saw agrees with the text; the probes do not hold it.

| Claim | Where the probe only prints |
| --- | --- |
| A corrected name is never sent, with `setCustomValidity` | [server](../probes/recipe-refused-and-corrected-server.mjs), whose one `expect` is about something else |
| From 1.5 to 3 is refused | [pair](../probes/recipe-refused-and-corrected-pair.mjs) |
| Back returns the page's scroll | [trial](../probes/recipe-place-answer-or-view-trial.mjs), “left at 400” |
| Back leaves Spain open; a reload closes the folds she opened; a rewritten address brings the jar back; Firefox and WebKit scroll to it on reload | [lead](../probes/recipe-all-or-one-part-lead.mjs) |
| Chromium paints nothing for 11 seconds, and Firefox ignores `blocking` | [late](../probes/recipe-all-or-one-part-late.mjs) |

The kept-page probe has a further hole. A browser that fails to start is caught and printed as “could not be tried”, and the file still passes. In my run every case was tried.

*Repair:* turn each into an `expect`, and make that `catch` set the exit code.

### The late script: WebKit is left out

*Where:* all-or-one-part.md, “The late script”.

The recipe reports two engines, though its proof says all was observed in three. *Observed:* WebKit knows `blocking="render"`, and with the script held for 12 seconds it first painted at about 5 seconds.

*Repair:* one clause for WebKit.

### The study behind “the new heading” recommends something else

*Where:* place-answer-or-view.md, “If a script changes the page instead”, the paragraph under the table.

[The source](https://www.gatsbyjs.com/blog/2019-07-11-user-testing-accessible-client-routing) found the heading best for people using a screen reader. Weighing all five sessions, its recommendation is a small skip link in each view, which takes the focus after the change (read).

*Repair:* say both, and why you still prefer the heading, or change the row.

### The two recipes for tabs undo each other's address

*Where:* place-answer-or-view.md, the table under the remembering lines; all-or-one-part.md, “When it must be a panel”, the limits.

*Observed,* with both printed scripts on one strip and a passage `#jar` inside By date. Follow the link: the passage shows, but the address becomes `#order=date`. Arriving at `#jar` does the same. So a copied address no longer names the passage. The first recipe's row “Follows a link to another part of the page: the tab stays” is also untrue as help when that part is behind the other tab, because then nothing shows.

*Repair:* a sentence in each, linking the other. Say which address wins, and that a strip should have one of the two scripts unless the app joins them in one listener.

### The radio question is marked up two ways

*Where:* which-of-these.md, “The document”; refused-and-corrected.md, “Radio buttons are one question”.

Both ask “How will you cook it?”. One gives the `fieldset` `role="radiogroup"` and explains why; the other has a plain `fieldset` with a `required` radio. *Observed* together: the refusal script writes `aria-invalid` on the plain group, which the third recipe itself calls deprecated.

*Repair:* add the role in which-of-these, with a link to the reason.

### Clear is offered here and advised against next door

*Where:* refused-and-corrected.md, the form's `<button type="reset">Clear</button>`; [let-me-have-it-back.md](../recipes/let-me-have-it-back.md), the paragraph on Reset.

The neighbour says to leave reset out, because undo does not bring the answers back. This recipe puts it beside Add in its smallest form and names no price. Did it take? sends its readers here for `reset`.

*Repair:* take Clear out of the printed form and keep the `reset` listener with a line: “If your form has a reset, …”. Or keep it, state the price, and link the neighbour.

### Which of these? declares its names for the whole page

*Where:* which-of-these.md, both scripts.

They are classic scripts with top-level `const form`, `season`, `none`, `all`, `pounds` and `bold`. Two reviewers of the other recipes [saw a second such script stop](./2-recipes-3.md) at the repeated name. The form also shares the id `batch` with the forms in refused-and-corrected and did-it-take, so `getElementById` finds the first one only (reasoned).

*Repair:* put braces around each script, as the neighbours do, and give the form an id of its own.

### Knows the word, takes several: no answer

*Where:* which-of-these.md, the table.

The deciding fact is whether she reads the answers or arrives with the word. The row “Takes several: a checkbox each” drops that fact. For three varieties out of thirty, thirty boxes are what the opening calls in the way.

*Repair:* one row that links [I may type one you have never stocked](../recipes/one-you-never-stocked.md), which has the chips, or a sentence saying that the boxes are still the answer and what they cost.

## Could

- **A refused field that is then disabled keeps its reason.** *Observed:* 25 refused, then a box that disables Crates. The form is valid, yet “Choose at most 8 crates” and the mark stay, because the script reads the validity flags without asking `field.willValidate`. This is the case of [Is this written here](../recipes/whose-value.md), where unticking disables the field.
- **A removed row breaks the refusal script.** *Observed:* a row with a server's reason is taken out of the page, then she types in a field outside any form. The script stops with an error at `new FormData(null)`. Skip questions that are no longer connected.
- **Paths that move.** Place-answer-or-view links `node_modules/…` without a leading slash. On `/pantry` it works; on `/pantry/jars` it asks for another address, and the tabs never arrive (reasoned). All-or-one-part writes `/dist/…`. Use one form with a leading slash in every recipe.
- **“ARIA in HTML says to remove the `href`.”** It is a note beside a *not recommended*. “Advises” is the right strength.
- **The specimens lag behind.** Place-answer-or-view's has no remembered address and no List or Grid, and all-or-one-part's has no link that opens a panel. These are the parts a reader would most want to press.
- **Length.** Place-answer-or-view also carries the disabled previous link, the trail, the chevrons and the folding menu. They are faults and markup of other elements. The part on pagination could move to its element's plan, leaving a line and a link.
- **Two stray items** for whoever tidies the study: the folder `specs/006-next-key/undefined/`, with two screenshots, and the two links in orchestration.md to files not yet written.

## Not checked

Installed browsers, screen readers, paper from a real printer, Find, and touch. The recipes name these as unknown, and I add nothing. I did not rerun the page-swapping script or the browser-tests probe, nor the remaining probes of the four.

## What was done

By the lead who took over the four recipes. Each finding was checked first, by running it or by opening the source, and each held. The new cases stand in the recipes' own probes, beside a control that takes the repair out again, in Playwright's Chromium 153, Firefox 155 and WebKit 26.6.

**Must**

- *A tab the app has refused.* Repaired as proposed, with a sentence that says why. In the [break probe](../probes/recipe-place-answer-or-view-break.mjs).
- *“Choose one” beside a chosen answer.* Repaired in both recipes. The new line under *What breaks it* covers any field that a script fills, empties or disables. In the [choices probe](../probes/recipe-which-of-these-trial.mjs), which puts the two printed scripts on one page.
- *The `fetch` code and Did it take?* Repaired from one side. The second listener is gone from It said no. In its place stand two lines for the listener printed in Did it take?, and a refusal there gains `field`. The [specimen's probe](../probes/recipe-refused-and-corrected-specimen.mjs) reads both files and joins them: a double click sends one request, and the words stand beside the field only if the answer is still the refused one. Did it take? was in another lead's hands, so I did not write in it. It still needs a sentence that points here.

**Should**

- *The first date in the second's `min`.* Repaired. It may be written when it changes. The reasons left against it are the field's own limit, which is lost, and the steps. I left out the browser's words, because the `data-` attributes can replace them.
- *Observed, but only printed.* Repaired: every line of the table is now an `expect`, and a browser that fails to start in the kept-page probe makes it fail. Two controls were added, for the step and for the rewritten address. Chromium's scroll on reload is still only printed, since the recipe claims it of the other two.
- *The late script in WebKit.* Repaired with one clause, and an `expect` for each engine.
- *The study behind the heading.* Repaired: both halves are told, and why I keep the heading. The study's present advice also adds a live region.
- *Two scripts on one strip.* Repaired with a limit in each recipe, linked to the other, and in the row of the table. Which address wins is the tab's. I print no joined listener, because nobody has asked for both.
- *The radio question.* Repaired, with a link to the reason.
- *Clear.* Taken out of the printed form. The listener stays under “If your form has a reset button”, with the price and the neighbour. The specimen keeps its button, to show what the listener does.
- *Names for the whole page.* Repaired: braces around both scripts, and the form is now `cooking`.
- *Knows the word, takes several.* Repaired with a row that leads to the recipe with the `textarea` and the chips.

**Could**

- *A disabled field keeps its reason*, and *a removed row stops the script.* Both repaired as proposed. Beside them I repaired a fault of the same kind: with the first radio button disabled, the group's reason was read from a button that cannot be refused.
- *Paths that move.* Repaired in these recipes. Five others still write `node_modules/` without the slash.
- *“Says to remove.”* Now “advises”.
- *The specimens.* The first now has the tabs that remember and List or Grid. Declined for the second: the script that reveals a panel works on the whole page, so it would also open the tab that the specimen shows failing.
- *Length.* Declined for now. The markup of the pagination, the trail and the menu goes to their plans when these are written. Until then this is its only place.
- *Stray items.* Left alone. The folder comes from [a probe of another recipe](../probes/recipe-one-you-never-stocked-specimen.mjs) that writes its pictures to a path nobody set. The two links wait for the second phase.
