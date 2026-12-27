# Review: four recipes about leaving, returning and explaining

Read against [the exit conditions](../../../docs/next/1-recipes.md) and [What good looks like](../orchestration.md#what-good-looks-like): [Keep this beside me](../recipes/keep-this-beside-me.md), [Put me back](../recipes/put-me-back.md), [Let me have it back](../recipes/let-me-have-it-back.md) and [Explain this while I keep typing](../recipes/explain-while-i-type.md), beside the recipes they link to.

## Verdict

The four answers are right, and each deciding fact does decide. The faults are in the printed code, at the point where one recipe meets another or an ordinary day. Four must be repaired first. The heaviest is in “Let me have it back”: on a page where nobody else has changed the figure, its script stops, and the promised draft is not kept.

“Observed” below, unless a probe is named, means my own runs of the printed markup with the change described, in Playwright's Chromium 153, Firefox 155 and WebKit 26.6, alike unless said. Those files are not in the folder, so each finding gives the steps.

## Sound, leave alone

- These probes ran again and passed: [explain](../probes/recipe-explain-while-i-type-trial.mjs), [put me back, lead](../probes/recipe-put-me-back-lead.mjs) and [break](../probes/recipe-put-me-back-break.mjs), [let me have it back, lead](../probes/recipe-let-me-have-it-back-lead.mjs), [page](../probes/recipe-let-me-have-it-back-page.mjs), [Escape](../probes/recipe-let-me-have-it-back-escape.mjs) and [held key](../probes/recipe-let-me-have-it-back-held.mjs), [keep, specimen](../probes/recipe-keep-this-beside-me-specimen.mjs), [states](../probes/recipe-keep-this-beside-me-lead-states.mjs) and [shell](../probes/recipe-keep-this-beside-me-lead-shell.mjs). Their controls fail where they should.
- The sources say what the recipes say. In HTML: closing a dialog, the focus fixup, autofocus and fragments, close watchers, `beforeunload`. In WCAG: dragging and error prevention. Also the Authoring Practices on dialogs and on deletion, Roselli, WebKit's source, MDN's data on `closedby`, and the periods of Gmail, Drive and GitHub.
- No guidance from the Authoring Practices is presented as a requirement. Every relative link in the four leads somewhere.
- Ask before the thing goes whether the person is inside it. Remember the record, not the button.
- The focus on the line after a removal, and the table of held keys behind it.
- The panel that takes the focus only when it would open unseen, and the notes kept by address.
- The sentence first, then `details`, then a popover. By finger, on the printed page, the popover closed at a tap in the field and the `details` stayed open, as the table says.

## Must

### Let me have it back: without a notice, the script stops and the draft is lost

*Where:* “The document”, the script's first lines.

`other.querySelector('data')` runs at load. On most days nobody has changed the figure, so the server sends no notice, `other` is null and the module stops there. Nothing after it runs: the draft is not stored, the button does not say that one is waiting, and the guard on a held Enter is missing.

*Observed:* take the `div id="other"` out of the printed page, write half a note, close, leave, return. The field is empty. With the notice in place the words are there. The lead's probe could not see this, because its server sends the notice with every page.

*Repair:* `other?.querySelector('data').value` and `other?.addEventListener`. With those two marks the draft came back (observed). Add the page without a notice to the lead's probe. Say also that a notice added later by script, as in [Tell me what happened](../recipes/tell-me-what-happened.md#someone-elses-change), is not heard: this script looks once, at load.

### Put me back: another control in the row is taken for Delete

*Where:* “The document”, `find` and the `submit` listener; “The proof”, “What should not: another button in the row”.

`find` takes the first control with the record's value, and the listener takes every press that sends the form. The proof tried only a `type="button"` with no value.

| Added to each row | What happened (observed) |
| --- | --- |
| The box of [All of these](../recipes/all-of-these.md), `name="order" value="medlar"` | After Escape, and after a removal, the focus is on a box and not on Delete |
| The same, and Enter on Medlar's box | “Delete Quince?” |
| `<button name="label" value="medlar">` | “Print a label for medlar?”, over a button Delete that deletes Medlar |
| A field for the weight, and Enter in it | “Delete Quince?” |

*Repair:* in `find`, ask also for `button.name === 'remove'`. In the listener, return before `preventDefault` if the submitter has another name. Both were tried: the focus is right, and the label is sent as a label. Enter in a box or a field still presses the first button of the form. For that, give the warning All of these already gives: point the row's button at a form of its own. That needs the next repair. Then correct the line in the proof.

### Put me back: outside a form, the row stays after the server has deleted it

*Where:* `take`, and “From a menu”, “hand `take` the menu's button as `from`”.

`take` looks for the same control with `item.closest('form')`. The rows of [What else can I do with this?](../recipes/what-else.md) stand in no form, and All of these advises tying a row's button to a form elsewhere.

*Observed:* the printed table outside its form, each button tied by `form="list"`. The server receives the removal. Then the script throws, the row stays, and the page says “Removing Medlar…” for good.

*Repair:* `item.closest('table, ul, ol')`. Tried in both arrangements: the row goes and the focus is on the next Delete.

### Put me back: “A question whose first button is Cancel absorbs the second Enter by itself”

*Where:* “Which place”, last paragraph; the dialog in “The document”.

This is true only while nothing before Cancel can have the focus. [Let me have it back](../recipes/let-me-have-it-back.md) says so and proves it, and What else puts `autofocus` on its safe button. *Observed* here: a sentence with a link above the buttons takes the focus from Cancel, and the second Enter would follow the link.

*Repair:* `autofocus` on Cancel, and “A question that opens on Cancel absorbs the second Enter”.

## Should

### Put me back sends the focus to a neighbour where its neighbours send it to the line

*Where:* “Which place”, second row of the table.

Let me have it back and Tell me what happened both leave a line where the thing was, and put the focus on it. Let me have it back explains when each answer holds; Put me back does not. A reader who starts here, and then adds the way back it demands, lands the person on the next button that removes.

*Repair:* one row in the table. “A thing they removed that leaves a line in its place” goes to “that line”, with the link.

### Two recipes print a form of their own and do not say that it cannot stand in another

*Where:* “The document” in Put me back and in Let me have it back.

HTML drops a form inside a form. *Observed*, with a form around the whole page: in Put me back the script stops at `list`, which is null, and Delete belongs to the outer form. In Let me have it back the first **Take off** belongs to the outer form, so it would post to another address.

*Repair:* a sentence in each. If the page is already a form, put these forms and the dialog outside it, and tie each button by `form="…"`. What else already says it of its dialogs.

### Let me have it back: the notice that comes with the page may never be heard

*Where:* “The document”, `role="alert"`; “What the keeper owes”; “Unknown”.

The recipe calls it unknown whether an alert already in the page is spoken. Tell me what happened says that it is not, and the [Authoring Practices](https://www.w3.org/WAI/ARIA/apg/patterns/alert/) say so of present screen readers (read). The recipe then sends a changed figure back “with a new notice” and names no other sign.

*Repair:* write the outcome in the `title`, as Tell me what happened and [It said no](../recipes/refused-and-corrected.md) do, and put the focus on the notice in the page that answers a refused save. Put both values on the buttons, as Tell me what happened asks: “Take theirs, 650 g”, “Keep mine, 600 g”.

### Keep this beside me: two assumptions about the page are not stated

*Where:* “The document”, and “Put away, or thrown away”, last paragraph.

- **The rows must be `li`.** With the same rows in a table, Show throws and nothing opens (observed). Batches with weights and dates are often a table. *Repair:* say it, or use `closest('li, tr')`; Put me back accepts both.
- **On the first page nothing opens a closed panel.** The recipe allows a form around `.desk`, then says that “the `invalid` listener above” opens the pane. That listener is the shell's: it looks for `aside.pane` and a dock. *Observed:* give the note a `name` and `required`, put the form round the desk, close the panel, press Save. Nothing is sent and nothing is said. *Repair:* say that the listener serves the shell only, and print the two lines the first page needs.

### Some results marked observed rest on probes that cannot fail

A printed line proves nothing the second time, as [Evidence](../orchestration.md#evidence) says.

| Claim | Probe | What it judges |
| --- | --- | --- |
| Explain: without script the tooltip appeared only in Chromium, and a tap showed it only in Firefox | [beside the work](../probes/telling-beside-the-work.mjs) | neither; both are printed |
| Explain: back by keyboard, `details` is open and the typed value is selected | [trial](../probes/recipe-explain-while-i-type-trial.mjs) | printed; only the popover is judged |
| Let me have it back: what `execCommand` does in each engine, and undo taking words from another field | [fields](../probes/recipe-let-me-have-it-back-overwritten-fields.mjs), [one field](../probes/recipe-let-me-have-it-back-overwritten-alone.mjs) | nothing: no `expect` in either |
| Keep: the letters kept or lost, 322 of 714 px, 79 px, the first click lost | [narrowing](../probes/recipe-keep-this-beside-me-narrowing.mjs) | the focus only |

*Repair:* turn those lines into `expect`. The last row comes first, because the author is asked to rule on that table.

### Explain: the popover in a browser without anchor positioning

*Where:* “The page”, last paragraph; “Unknown”.

The lead left this unknown, and the recipe does not say so. *Observed*, with the rule cut to `inset: auto; margin: 0`: the popover still opens by its button, but no longer turns upwards. At 320 by 256 Firefox cut it off at the foot of the window. It hid the field at one position in Chromium at that size, and in WebKit at two larger ones. [MDN's data](https://github.com/mdn/browser-compat-data/blob/main/css/properties/position-area.json) gives `position-area` from Chrome 129, Firefox 147 and Safari 26 (read).

*Repair:* one sentence with those versions, and that an older browser may cover the field or cut the words.

## Could

- **Put me back** says the same thing of a refusal and of a lost answer: “The server did not confirm”. [Did it take?](../recipes/did-it-take.md) separates them. If the answer has a reason, show it.
- **Let me have it back** cites the milder half of its trial. In the same trial, typing the patient's details again cut the odds by 40%, against 16% for the one-click question ([abstract](https://pmc.ncbi.nlm.nih.gov/articles/PMC3638184/), read). That bears on how to ask when nobody will hold the thing.
- **Explain** links to no outside source. The rule that a button without a `type` sends the form is in [HTML](https://html.spec.whatwg.org/multipage/form-elements.html#the-button-element), which What else already links.
- **Length.** Without code: 2,550 words, 2,226 and 2,127. In Keep, the four ways to narrow and the repair of the custom states are plans for the shell. They could move to its element's plan and leave the recommendation and a link.
- **A stray folder**, `specs/006-next-key/undefined/`, holds `ltr.png` and `rtl.png`. Some probe writes to a path it never set. It belongs to none of these four.

## What I did not do

I did not rerun the probes for travel, width, the ways to build the panel, closing or history. I ran no installed browser, screen reader or phone. Of the author's tools I read only the few lines of practical-pig and tabularius that Put me back cites; both do what it says.

## What was done

By the lead who took over the four recipes. Each finding was tried before it was repaired, on the printed markup in the three engines, with the old code as the control. The trials are now in the probes named here.

| Finding | What was done |
| --- | --- |
| Let me have it back: no notice, no draft | Repaired as asked. The text says when the notice is there, and that a later one needs that part of the script run again. The [lead's probe](../probes/recipe-let-me-have-it-back-lead.mjs) has the page without a notice |
| Put me back: another control taken for Delete | Repaired as asked, for the labels too. The box, the field and the button that sends are in the [lead's probe](../probes/recipe-put-me-back-lead.mjs), and the line in the proof is corrected |
| Put me back: rows outside a form | Repaired as asked, and tried with the table inside another form and in none |
| Put me back: the second Enter and Cancel | Repaired as asked, in the specimen too |
| The neighbour, or the line | The row is added. The next row now says “which leaves nothing” |
| A form inside a form | A sentence in each recipe. Both arrangements were tried |
| The notice that comes with the page | Repaired, but for one label. The title and the focus are in “What the keeper owes”, and a refused save was run for the first time. **Take theirs** has its figure. *Declined:* the figure on **Keep mine**. She may type another before she presses, and the button would then name a figure that is no longer hers |
| Keep: the rows must be `li` | The script takes a `tr` too, and the text says where the `id` goes. Tried in a table |
| Keep: a closed panel on the first page | The text says which listener is the shell's, and prints one for the first page. Close now also works when no batch has been shown |
| Probes that cannot fail | The lines behind the four claims are now `expect`: [narrowing](../probes/recipe-keep-this-beside-me-narrowing.mjs), [fields](../probes/recipe-let-me-have-it-back-overwritten-fields.mjs), [one field](../probes/recipe-let-me-have-it-back-overwritten-alone.mjs) and [explain](../probes/recipe-explain-while-i-type-trial.mjs), which now tries the kit's tooltip itself. The first click was already judged, in the [follow-up](../probes/recipe-keep-this-beside-me-narrowing-followup.mjs), and only for a small button. On a wide one the click counted, so the table now says “can miss its button” |
| Explain: no anchor positioning | A sentence with the versions, and the case in its probe. That probe also measured the popover one frame too early in Chromium, and is repaired |
| Put me back: a refusal and a lost answer | A sentence. The code is unchanged, because the form of the reason is the server's |
| Let me have it back: the trial's second result | Added |
| Explain: an outside source | Added |
| Length | *Declined in part.* The plan for the shell does not exist yet, and the author rules on that table from here. The passage on custom states is shorter. When the plan is written, both can move. The repairs added about 40 words to Keep, 190 to Put me back and 120 to Let me have it back |
| The stray folder | Left to the integrator. The likely writer is `recipe-one-you-never-stocked-specimen.mjs`, whose screenshots go to `${process.env.SHOTS}/ltr.png` and `rtl.png` with no value for `SHOTS` (read) |

After the repairs, the probes that read the four recipes or their specimens passed in Playwright's Chromium 153, Firefox 155 and WebKit 26.6: the leads', the specimens', the strangers' on Put me back, and those with new `expect` lines. One new line in the narrowing probe was wrong for WebKit as shipped. It was corrected, and only that case was run again. The probes for width, travel, the ways to build the panel, custom states, closing, Escape, held keys, history and the places compared were not rerun.
