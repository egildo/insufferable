# Review: the map

The first pass of phase 1, read against [its exit conditions](../../../docs/next/1-map.md) and [What good looks like](../orchestration.md#what-good-looks-like). Reviewed: [the map](../map.md), its four accounts, a sample of the notes and probes, and the three checks that ran beside this one.

## Verdict

The map does its job. Rows are grouped by decision, near misses are real, refusals have reasons, and the disagreements are left where the author can see them. It can go to the recipes after five repairs. One of them matters more than the rest: the repair proposed for Select all, taken alone, still sends rows that nobody can see.

## Sound, leave alone

- The 185 rows are there, and every relative link in the map and its accounts leads somewhere. The two broken links in the study are to files of the second phase.
- I ran again [the lead's probe on working](../probes/working-lead.mjs), [Escape in the combobox](../probes/map-escape-and-words.mjs), [figures](../probes/answers-how-much.mjs), [membership](../probes/table-membership.mjs) and [other conditions](../probes/telling-other-conditions.mjs). All agreed with the accounts, except for the omission noted below.
- I read the sources behind three claims: the button rule in HTML, dragging in WCAG, and alerts that disappear in the Authoring Practices. All three say what the accounts say.
- The near misses and the paragraphs on what would change the lead's mind are the best of it.
- `type="button"` written by the elements, the pane that keeps the focus, the combobox's refreshed list and composition, the second press of a waiting button, folds that open on paper, `aria-current` drawn on the link, and Wider and Narrower beside the splitter. The third reader tried the lesser answer to each, and these stand.

## Must

### Select all, repaired as proposed, still sends rows nobody sees

*Where:* `map/working.md`, “Which ones did I choose?”, first row; `map.md`, “First” and “For the author”.

The row says “Repair: only the rows that show. Until then, the two attributes in the document”. The word *until* is wrong. The repair cures the press on Select all. It does nothing about a row that was ticked before the filter hid it.

*Observed* in Playwright's Chromium 153, Firefox 155 and WebKit 26.6, with the selector in `table.js` replaced by `tbody:not([hidden]) > tr:not([hidden]) > :first-child input[type=checkbox]:not(:disabled)`. Four rows in a form; tick row 3; hide rows 3 and 4; press Select all.

| The filter writes | Header's box | The form sends |
| --- | --- | --- |
| `hidden` only | ticked | 1, 2 **and 3** |
| `hidden`, and `disabled` on the box | ticked | 1 and 2 |

So after the repair the header says “all of these” over a set that is larger. Today the header at least covers everything it ticks.

*Repair:* say that the app writes both attributes whenever the filter narrows the *choice*, before and after the repair, and that the count in words is owed whenever a ticked row is out of sight. The account's own near miss already holds the distinction; the disposition must follow it. The recipe “All of these, and only these” should carry this case as its proof.

### “The first two come from real use” is not so

*Where:* `map.md`, “Assumptions that met a counterexample” and “How to read a row”; the order of “First”.

The first assumption, about the header's checkbox, rests on the Quince study, which is a specimen, and on the ledger walk, where the walker supplied the filter. Only the second comes from a tool.

The cause is the definition. *Observed* covers a page of the kit's own, a walk and one of the author's tools alike. Of the 83 rows marked *observed*, about twenty name one of the author's other tools, and all of those are in Answers. In Reading, Working and Telling the evidence is our own specimens. A specimen shows that a fault exists. It does not show that anyone needs the thing.

This changes the weighing by frequency and reach that the plan asks for, and which the map does not do. By a count of the markup (read, not run), tabularius and practical-pig both use the shell, the splitter, the tree, the toolbar and the tabs. Neither has a table with a checkbox in its header. The pane that closes under someone's hands reaches two real tools today, and Select all reaches none that I found.

*Repair:* correct the sentence. Divide *observed* in the table of words into “in a tool” and “in a specimen or a walk”, and mark the rows. Add the reach to each line of “First”, and order by it. One useful find: practical-pig already has a button that says “Select all” with the number after it. It is a real case for the row “All of them, not just this page”, now marked *hypothetical*.

### The menu can close before its item acts, so nobody has to return the focus

*Where:* `map/telling.md`, “Where am I when it is over?”; `map.md`, “For the author”; the recipe “Put me back where I was”.

The third reader is right, and I tried the two cases it left open. With the menu closing in the same click, on capture, the dialog remembers the menu's button.

*Observed* in all three engines, by Enter, Space and click:

| An item that… | As shipped | Closing first |
| --- | --- | --- |
| opens a dialog, then Escape | focus on the body | focus on the menu's button |
| opens a dialog, in a menu inside another dialog | focus on the body, outer dialog open | focus on the inner menu's button |
| moves the focus elsewhere by script | stays elsewhere | stays elsewhere |
| closes the menu itself | focus on the menu's button | the same |
| opens another popover | **nothing is left open** | the popover is open |

The last line is a second fault that the map does not have. A probe must wait after opening the menu: pressed at once, Enter in Chromium went to the opener.

*Repair:* the disposition becomes “Repair: the menu closes before the item acts”. Take the question away from the author. Add the popover to the row.

### Drawing the file field does not answer what the tools needed

*Where:* `map/answers.md`, “What can the browser answer for me?”; `map.md`, “What the map found” and “Next”.

All five tools hide the field to put their own words on the button: “Open PDF”, “Open a Word document”. A stylesheet can dress the native button and cannot change its words. So a drawn field would be hidden again. The account names this doubt itself, and the markup settles it (read).

*Repair:* compose. A button with the app's words opens a hidden file field, and the chosen name is written beside it. Say that a field with `display: none` inside a label cannot be reached with Tab, and report the three viewers in their own repositories. Defer the drawing until a tool shows the native control. Remove “the nearest thing to a gap”.

### Tabs that follow the address have no user

*Where:* `map/reading.md`, “Links into tabs”; `map.md`, “For the author”.

“Two of our own pages already need it” is one page. The example app is a copy of the demo, with the same sentence and the same link (read, by comparing the files). The map also says, under “Settled by looking”, that those tabs should go. After that nothing needs the feature.

*Repair:* mend the demo and its copy. In `tabs.md`, say that a passage someone will link to does not belong in a panel. Keep the ten lines in the recipe for an app that must. Change the recommendation to “the manual”, or remove the question. What would reopen it: a tool whose tabs are right and which must be linked into.

## Should

### In forced colours, the worst case was left out

*Where:* `map/telling.md`, “Does the meaning survive the way I work?”

[The scout's note](../notes/map/telling-other-conditions.md) and my rerun both show that the combobox's current option cannot be told from the others, in either engine. A person presses Down, sees nothing move and presses Enter on a guess. The note also has a busy button that is blank in Firefox, and an `aria-disabled` button that looks available. The account mentions none of the three. The second and third matter because the map recommends both attributes elsewhere.

*Repair:* add them to the row on states. The combobox's option comes first.

### The ring has a small cure, with a price to name

*Where:* the same group; `map.md`, “How are focus and state shown in forced colours?”

I reran the third reader's rule and it works: in Firefox the focus went from no changed pixels to between 163 and 1,936 on eight controls. As written it uses `!important` on everything, so it also removes any outline an app draws for its own reasons. The thick underline for *selected* and *pressed* is visible and slight, about 80 changed pixels.

*Repair:* one rule in one file, aimed at the kit's own resting rings. Put the underline in a sketch before choosing it. Keep the author's question about a system colour for what a shape cannot reach: the switch, the invalid field, today, the combobox's option.

### Disabled items are skipped, and nobody weighed it

*Where:* `map/working.md`, “How else can I get at it?”

The Authoring Practices keep disabled items [reachable by the arrows](https://www.w3.org/WAI/ARIA/apg/practices/keyboard-interface/#focusabilityofdisabledcontrols) in a menu, a listbox, tabs and a tree, so that they can be discovered (read). The kit passes over them in its menu and its tabs. [The plan](../../../docs/next/1-recipes.md#open-a-list-a-menu-or-a-question) asked for this comparison. It is guidance, and either answer can be defended. It touches the same question as Undo, below.

*Repair:* one row, “Why can't I reach Paste?”, with a recommendation for the author.

### Undo: two rows, one condition

*Where:* `map/working.md`, “Undo, undo, undo” and “It says I can't undo”.

With `aria-disabled` the focus never falls. The toolbar only has to leave its Tab stop on the button that has the focus. *Observed*, by rerunning the reader's trial: one condition does it in three engines, and Tab then leaves the toolbar.

*Repair:* join them, with `aria-disabled` in the examples. State the limit: the handler must ignore the press, and a button with `disabled` still drops the focus.

### The least answer for one and a half is smaller

*Where:* `map/answers.md`, “Must the figure be exact?”

Text with `inputmode="decimal"` and `pattern="[0-9]+([.,][0-9]+)?"` keeps 1,5, and refuses “1.234,5” and “2 kg” without a script, in three engines (rerun). It fails only at the bounds: 25 passes where the limit is 20.

*Repair:* give this as the least answer, and script for the bounds only. Keep the question of the installed browser first, since it can overturn the whole group.

### Repairs asked for by a hypothesis

Each of these should be lowered, with what would raise it again.

| Where | Now | Should be |
| --- | --- | --- |
| Working, “Hide the date on a small screen” | *Observed*, repair, among the first failures | The notebook's table is not a grid (read). In a grid it is hypothetical, and `table.md` lists hidden columns as not built. A sentence there |
| Answers, “Hold this while you ask me about it” | Draw read-only | The one tool that does it writes the reason beside the field already. A sentence in `field.md` |
| Answers, “I did not see that one”; “First” in the map | Draw the refused segmented control | The house's controls start with a choice. A sentence in `segmented.md` |
| Answers, the combobox's doubled `change` and leftover attributes | Repair | Take the value and empty the field, which gives one event (rerun). A sentence in the manual. Working's row on the command search need not wait |
| Reading, `li.card`; Working, the header's box after Back | Repair | When `card.css` is open anyway; after an installed Chrome has shown it |

### The base layer breaks its own test

*Where:* `map/reading.md`, “Does it survive a narrow screen and a sheet of paper?”

The test is that a page would lose words or meaning. A heading left at the foot of a sheet loses neither, nor does a figure or a row that splits. For the two rows on long lines, one inherited rule is enough, and safer: `overflow-wrap: break-word` on the body with `white-space: pre-wrap` on `pre` holds 320 px and leaves a table's first column at 100 px. `anywhere` shrinks it to 60, 61 and 43 (rerun).

*Repair:* join the long lines and use `break-word`. Send the page breaks to a print example in the manual, or change the test and say so.

### One name for two things: “the studio”

*Where:* all four accounts.

Sometimes it is the BelType studio, an app, and sometimes `dev/studio.html`, the benchmark. Answers opens by naming the app, and “This blue” is in the benchmark. Working means the benchmark throughout, until “the studio's own amendments pane”, which is the app. The two carry different weight as evidence, and a builder will open the wrong one.

*Repair:* “the BelType studio” and “the studio benchmark”, everywhere.

### The accounts disagree about what may stay as it is

*Where:* the four sections called “The catalogue, judged by these tasks”.

Telling says that dialog, callout, disclosure and status earn their place as they are. Its own rows repair the dialog's header and the callout's kinds, and Reading repairs disclosure and status on paper.

*Repair:* one catalogue, in `map.md`, one line for each element. The second phase needs that list, and the four partial ones can go.

### The same decision in two places

*Where:* across the accounts.

The third reader lists nine groups, and I agree with them: `type="button"` for the chip and for Bold; reset; two fields and one check; the current link; the splitter; the replaced words; progress; Escape in the combobox; what may be a tab.

*Repair:* one row keeps the disposition and the owner, and the others link to it. List the groups in `map.md`, so that each element's plan takes one item from each.

### Trials that were not kept

*Where:* `map/answers.md`, “My run”; `map/telling.md` and `map/reading.md`, “My own checks”.

[The rule](../orchestration.md#evidence) is that *observed* carries a probe file. Reading and Telling at least give the markup for most of theirs. Answers gives none, and rests on such runs for the chip's hidden input, checkboxes in `.choices`, the message under a segmented control, 15 sent where 20 is the limit, and the label that Tab passes over.

*Repair:* one probe file for each of the three accounts, or the word *reasoned*.

### The recipes: eighteen, five of them short

I accept most of the third reader's cut, and decline two parts of it.

- **Remove two.** “Follow that, and bring me back” becomes a paragraph of the manual, with the skip link in `shell.md`. “Let me find one among forty” becomes a paragraph in `card.md`, with the four kinds of nothing in `empty.md`. The rows already carry both.
- **Make five short:** “Which of these?”, “One and a half, the way I write it”, “The day I know, or the day I am looking for”, “Explain this while I keep typing”, “Let me look around before I choose”. In the first, *all and none* and *leave as they are* go to “All of these, and only these”.
- **Keep “Let me look around before I choose” apart from the table.** The fact that decides is different: whether arriving commits the person, against who needs the arrows. The map says so itself. The evidence is thin, so it is short.
- **Keep “Put me back where I was” full.** The platform covers one case out of several, and six other recipes send their reader to it. It gets lighter once the menu and the toolbar are repaired.

## Could

- **What the coverage check found missing.** Add three lines under “What to decline”: a bar of menus, sound and video, an embedded document. Add a row for what a table is called and what it adds up to, `caption` and `tfoot`, since a ledger asks both. Say in a sentence that avatar, tag, divider and density met no task. I would not add rows for `aria-rowcount`, `aria-valuetext` or presentational roles: nobody has met a failure there.
- **Landmarks on an ordinary page.** The map covers the shell only. One sentence in the recipe on places is enough: name two `nav`s apart.
- **The tooltip's Escape.** In Firefox and WebKit the cure is one word, `hint` for `manual` in the fallback (rerun). Say so, and check the oldest browser the kit supports. Chromium's half is the browser's.
- **Probes that cannot fail.** About twenty probe files only print and judge nothing, so they end well whatever happens. Those that a repair will rest on should gain an `expect` before the third phase.
- **Links to `/Volumes/dev/…`** in Answers open on one machine only. A name and a commit say as much.

## Not checked

I did not judge the probes on paper, folds, travel or dates, open installed browsers, or listen to a screen reader. The markup in the author's other tools was read and searched, not run.

## To repeat the Select all trial

With [`browser.mjs`](../probes/browser.mjs), route `**/dist/components/table.js` to the built file with the selector replaced as above, then call `blank()` with this and the module.

```html
<form id="f"><insufferable-table><table>
  <thead><tr><th><input id="all" type="checkbox" aria-label="Select all"></th><th>N</th></tr></thead>
  <tbody>
    <tr id="r1"><td><input type="checkbox" name="row" value="1" aria-label="Select 1"></td><th scope="row">1</th></tr>
    <!-- and the same for 2, 3 and 4 -->
  </tbody>
</table></insufferable-table></form>
```

Click the box in `r3`, set `hidden` on `r3` and `r4`, click `#all`, and read `new FormData(f).getAll('row')`. The case that comes out the other way also sets `disabled` on the two hidden boxes.

## What was done

By the integrator, after the review. Each finding was checked before it was acted on. The repairs were run on altered copies of the modules, in [one probe file](../probes/map-repairs.mjs), and the source of the author's tools was read again.

### From this review

| Finding | What was done |
| --- | --- |
| Select all still sends rows nobody sees | Repaired. The trial gave the same result in three engines. The account has one definition, the two attributes before and after it, the number in words, and the case as the recipe's proof |
| “The first two come from real use” | Repaired. *Observed* is now *in use* or *specimen*, and every row is marked. Reading the tools overturned about a dozen rows marked *hypothetical*. “First” names who meets each fault, and is ordered by it |
| The menu can close first | Repaired as asked. The popover is in the row, and the question has left the author's list |
| The file field | Repaired as asked: compose, and no drawing. The three viewers are named for their own repositories |
| Tabs that follow the address | Repaired as asked: mend the demo and its copy. The question is gone. Two tools already keep the address themselves |
| Forced colours, the worst case left out | Added: the combobox's option first, then the unavailable button and the busy one |
| The ring's small cure | Accepted, with one change. The rule sits in a layer after the kit's, without `!important`. [Tried](../probes/telling-lead.mjs) in two engines: an app's own outline stays |
| Disabled items are skipped | Added as a row and a question for the author, with one rule for both attributes. It was tried on a copy of the menu |
| Undo, two rows | Joined, with the limit stated |
| One and a half | Repaired: the pattern first, a script for the bounds only |
| Repairs asked for by a hypothesis | All five lowered, each with what would raise it again |
| The base layer's test | Repaired: one inherited `break-word`, and the page breaks go to an example. The ground of `mark` stays in the base, because on paper the ground is its whole meaning |
| “The studio” | Repaired in all four accounts |
| Four catalogues | One, in the map, with a line for each of the 42 elements |
| The same decision in two places | Repaired: nine rows own, the others link. The list closes the map |
| Trials that were not kept | [Answers](../probes/answers-lead.mjs), [reading](../probes/reading-lead.mjs) and [telling](../probes/telling-lead.mjs) each have a probe file that can fail. Two sights, on paper and by hand, are not in them, and Reading says so |
| Eighteen recipes, five short | Accepted, with this list |
| What the coverage check found missing | Added: three refusals, a row for `caption` and `tfoot`, a sentence on what met no task |
| Landmarks on an ordinary page | Added to the row on navigation, and to the scope of the recipe on places |
| The tooltip's Escape | Added, with the browser still to be checked |
| Probes that cannot fail | Not done. Twenty-two of them only print. The plan that rests on one should give it an `expect` then, when it is known what must hold |
| Links to `/Volumes/dev/…` | Replaced by the tool's name; the commits are on the map |

### From the reader who tried the lesser answer

| Finding | What was done |
| --- | --- |
| Fold “Let me look around before I choose” into the table | Declined. Whether arriving commits is a different fact from who needs the arrows. Two tools answer it differently with the same tree, and both are right. It is short |
| Make “Put me back where I was” short | Declined. The platform covers one case of several, and other recipes send their reader to it |
| The ring's rule with `!important` | Declined in that form, as above |
| The author need not rule on system colours | Accepted for the ring. Declined for the switch, the refused field, today and the combobox's option, until a shape has been drawn for each |
| The other cuts | Accepted, as this review weighed them |

### From the two checks of coverage

| Finding | What was done |
| --- | --- |
| Rows for `aria-rowcount`, `aria-valuetext` and presentational roles | Declined, as the review advises. Nobody has met a failure there |
| Avatar, tag, divider, density, and looking at a picture | Named as untested by any task. No sentence was invented for them |
| Unavailable items, and names for landmarks | Added, as above |

### What the second reading of the tools changed

The menu at the pointer had been refused for want of a user, and practical-pig has one. Editing in cells had nobody, and the BelType studio does it. A live conversation, late answers, figures gone stale, reasons beside a command and a list reordered by dragging were hypotheses, and each is in use. The kit still builds none of them, but the reasons have changed, and the rows give the new ones.
