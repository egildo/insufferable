# Review: phase 1, whole

Read from [the README](../README.md) as the author would, then [the map](../map.md), [what the recipes ask of each element](../map/elements.md) and the eighteen [recipes](../recipes/README.md). I sampled the four accounts, the notes and the probes. The exit conditions are in [the order of work](../../../docs/next/README.md#the-order-of-work), [the map's brief](../../../docs/next/1-map.md) and [the recipes' brief](../../../docs/next/1-recipes.md).

## Verdict

**Can phase 2 begin tomorrow from this folder alone?** Nearly. The evidence is there, and so is a brief for every element that met a task. But the map says that phase 2 waits for six rulings, and everything else in the folder says that it does not. The brief is also in two lists that disagree about the button and the splitter, and it leaves out a sorting fault that the plan had asked about. These are small repairs in prose.

**Would the author learn something?** Yes. Five things are likely to be new to him: a closed menu decides where a dialog returns the focus; a held key is a string of presses; Safari does not focus the button one clicks; a number field can turn 1,5 into 15; and a border that is transparent at rest shows up in forced colours. On a phone, the README and the questions work. The long recipes are for a desk.

## Sound, leave alone

- The near misses, and the one fact that separates each pair. They are the best of the work.
- The words for evidence, and the frank list of what nobody knows.
- The questions for the author: both sides, a recommendation, and what would change it.
- The count. The four accounts hold 38, 51, 48 and 47 rows, which makes 184. All 42 element documents have a line in the map.
- The links. Of 1,524, two lead nowhere, and both are to files of phase 2.
- Four of the six recipe and map probes I ran again passed whole: [Put me back](../probes/recipe-put-me-back-lead.mjs), [All of these](../probes/recipe-all-of-these-lead.mjs), [the map's repairs](../probes/map-repairs.mjs) and [the shell](../probes/recipe-keep-this-beside-me-lead-shell.mjs). The other two are below.

## Must

### Phase 2 waits, or it does not

*Where:* `map.md`, “For the author”, the sentence above the table.

It says: “The first six change what gets built, and phase 2 waits for them.” [The orchestration](../orchestration.md) says otherwise. A plan may be *waiting on* a named decision, and the decisions are written at the end of phase 2. [The workflow](../workflows/2-elements.js) runs without the answers, and the README goes straight on to “What the second phase takes up”. An author who believes the map will hold up work that could start. A lead who believes it will stop.

*Repair:* “The first six change what gets built. Phase 2 plans on the recommended answer and marks each plan that depends on one. Nothing is built before he rules.”

## Should

### A date under the name changes what the column sorts by

*Where:* `map/elements.md`, “Table”; `map/working.md`, the rows on order.

The recipes' brief asked for this test by name: add a `time` under the variety, and see what “Variety” sorts by. No recipe, account or list of findings mentions it. [The notebook's plan](../../005-quince-notebook/plan.md) puts the date there on a phone, so it is a likely page.

*Observed*, with the shipped module, in Playwright's Chromium 153, Firefox 155 and WebKit 26.6. Three rows, one press on Variety. Without the date the order is Champion, Meech, Vranja. With it the order is Vranja, Meech, Champion, which is the order of the dates. The cause is one line in [`table.ts`](../../../src/components/table.ts): the key is the first `data` or `time` anywhere in the cell. The [document](../../../src/components/table.md) states the rule and not this consequence.

*Repair:* one line under Table, *Code*, with the case as a probe. The question for the plan is which fact in a cell identifies its column.

### Two lists of the elements disagree

*Where:* `map.md`, “The elements, one by one”; `map/elements.md`.

*Keep* is defined as “nothing here argues against it”. The map keeps the button, and the other list gives it a fault in its code: words in a `span` lose the button's name while it is busy. The map keeps the splitter, and the other list gives it two. The header cell of a row, drawn like a column heading, is only in the second list. The icon is only in the first, and is missing from “Not met”.

The workflow for phase 2 names neither list. It sends the leads to the README and the recipes, so they reach the second list only if they follow the README's link.

*Repair:* change the two dispositions to *Repair*, add the row header to Table, and add the icon to the second list. Name `map/elements.md` in the workflow's prompt for a lead.

### The first thing to do is not the same on two pages

*Where:* `README.md`, “What the second phase takes up”; `map.md`, “First”.

The map orders its first group by reach, and begins with who names the next place: the pane, the toolbar and the menu. Dragging comes second. The README agrees that a lost focus is the commonest harm, then starts with the combobox and gives no reason. It leaves out Wider and Narrower, which the map ranks second and WCAG requires. It puts the examples last, and says that they “cost least and are copied most”, which argues for doing them early.

*Repair:* follow the map's order, or give the reason in a sentence. Add Wider and Narrower.

### A sentence about 1,5 says more than was seen

*Where:* `README.md`, “Some native answers are wrong answers”.

“A number field in Chromium sends 1,5 as 15 in English.” [The recipe's own table](../recipes/one-and-a-half.md#the-proof) says something else. The test's Chromium gave 15 in every language tried. Installed Chrome, in Italian, gave 1.5, and in English it was not tried. WebKit gave 15 in English. The author has an Italian Mac: he may type 1,5 in Chrome, see it work, and doubt the rest.

The next sentence has the same trouble. “A list of several loses the set to one arrow” is false of Chromium under the kit's own stylesheet, as [Which of these?](../recipes/which-of-these.md#the-proof) says.

*Repair:* “A number field can send 1,5 as 15. The test's Chromium did in every language, and WebKit did in English. Your Chrome, in Italian, reads it rightly. Everywhere we looked, 2.000 became 2.” For the list, add “in Firefox and WebKit”.

### One server, two languages

*Where:* `recipes/did-it-take.md`; `recipes/tell-me-what-happened.md`.

Both scripts send a batch to `/batches` and read the answer. The first expects `words`, `key` and `field`. The second expects `said` and `row`. A notebook needs both: to know a second arrival, and to put the new row in the list. The second says that it has neither the waiting nor the key, and links to the first. Nobody shows the two together, although [It said no](../recipes/refused-and-corrected.md#the-change) does print its join. The second also adds a batch with no key, against the map's own choice that such an addition “always carries a key”.

*Repair:* one name for the sentence in both. In Tell me what happened, print the lines that add the key and the guard, or say which script to start from when a page needs both.

### Two proofs do not pass when repeated

*Where:* `probes/recipe-tell-me-what-happened-lead.mjs`; `probes/recipe-did-it-take-lead.mjs`.

*Observed.* The first now fails in all three engines, on one line: “control: without the attributes that script stops”. The script is borrowed from [Take it away](../recipes/let-me-have-it-back.md#the-document), which was later repaired so that a page without a notice no longer stops it. The recipe is right and the control is old. But this is the proof that both recipes rely on, and it exits with an error.

The second failed once in Firefox, in its control for a used key after a reload, and passed whole when I ran it again.

*Repair:* change the first control to what now happens without the attributes: **Take theirs** does nothing. In the second, find out why the words were still empty. The probe may read them before the answer comes. Then run every lead's probe once more, since the recipes were repaired in parallel and borrow from each other.

### Nobody can tell which failures are expected

*Where:* `README.md`, “The rest of the folder”.

It says that some probes named `break` fail “because the draft was repaired”. I ran all seventeen, and eleven fail. They belong to eight recipes: All of these, Keep this, Take it away (two files), One you have never stocked, Read it, It said no, What else (two) and Written here (two). The reasons differ.

- In most, a `FAILS` line means that the break worked, by the file's own first lines. It may still work today.
- Five stop part of the way: those of All of these, Keep this, One you have never stocked, and both of What else. Three say that the recipe no longer has the line they look for. The cases after that point do not run.
- In One you have never stocked, a control fails, so its cases on the strict list no longer test anything.

The orchestration asks for the opposite: a probe that fails by itself when something is wrong. Did it take?, Tell me what happened and A place already do it well. They run the first version and the present one side by side.

*Repair:* say in the README what a failure in these files means, and name the ones that no longer run. Bring the five that stop up to date, or delete them where the lead's probe holds the same case.

### Faults that are described instead of repaired

*Where:* `recipes/README.md`, “Copying the code”.

It says that five recipes print `node_modules/` without the slash that the address needs. Adding five slashes is shorter than the warning, and the map itself says that people copy the example.

The same goes for Reset. The map says that a small form has none. One and a half prints `<button type="reset">Clear</button>`, then tells the reader to leave it out.

*Repair:* add the slashes and delete the warning. Take Clear out of the printed form, as was done in It said no.

## Could

- **“The demo's stale error is repaired”** (`map.md`, Field). It reads as done, and the README says that nothing in the kit has changed. Write “should go”. The second list says that the tooltip “writes `hint` for `manual`”. I take it to mean that it should write `hint` where it now writes `manual`. Say so.
- **The author's questions are in two places.** The workflow tells phase 2 that they are in the README, which has six and a line of smaller ones. The twelve are in the map. Point there.
- **The check against the Authoring Practices is out of sight.** The brief asks a second reader to account for every pattern. [It was done](../notes/map/coverage-apg.md), and no page links to it. It lists what is missing: landmarks on an ordinary page, counts of rows, spoken values. Link it from “What to decline”, with a word on each.
- **Reading a little HTML very closely.** The brief asked two readers to predict five small edits before the recipes were given out. I found only the anchor without an `href`. If the rest was dropped, say so in a line.
- **One act, several words.** A batch is taken off and put back in one recipe, removed and restored in another, and deleted in a third. The first two send to the same address. Choose one pair for the notebook.
- **Length.** The recipes hold some 44,000 words, and seven are near 3,000 or above. Did it take? is the longest. Its part on the old answer has its own code and its own question, and its lead agreed that it could stand alone. Move it out. Leave the others until the plans of phase 2 take over the parts about the kit.
- **`undefined/`.** Two stray pictures in a folder of that name. [The probe of the specimen](../probes/recipe-one-you-never-stocked-specimen.mjs) writes them when `SHOTS` is not set. Delete the folder and give the probe a default.

## Not checked

I read the accounts of working and telling whole, most of the one on answers, and about half of the one on reading. I opened few of the outside links. I read no more than a sample of the notes. Of the probes I ran the six named above, the seventeen named `break`, and one of my own for the date under the name, which is not in the folder. No screen reader, phone or installed browser was used.

## What was done

By the integrator. Each finding was tried, or read in its source, before anything was changed, and each held. The probes ran in Playwright's Chromium 153, Firefox 155 and WebKit 26.6.

**Must**

- *Phase 2 waits, or it does not:* repaired with the sentence proposed, in [the map](../map.md#for-the-author).

**Should**

- *A date under the name:* confirmed in the three engines, and now [a probe](../probes/recipe-read-work-or-write-date.mjs) with the undated table as its control. It is under Table in [the findings by element](../map/elements.md), with the question for the plan. A `data` round the name, before the `time`, cures it today.
- *Two lists of the elements:* button and splitter are *Repair*, the row header is in the map, the icon is in the second list. *Keep* now says that a document may still owe a sentence. The workflow of phase 2 names both lists.
- *The first thing to do:* the README follows the map's order, with Wider and Narrower second. The examples may go beside any of it.
- *1,5 sent as 15:* repaired as proposed, and the list of several now names Firefox and WebKit.
- *One server, two languages:* the sentence is `words` in both. [Tell me what happened](../recipes/tell-me-what-happened.md#an-addition-with-a-key) prints the lines that add the key, and says to start from its own script. [Its probe](../probes/recipe-tell-me-what-happened-lead.mjs) puts those lines in the page and loses an answer: one batch with them, two without.
- *Two proofs:* the control now says what happens, which is that **Take theirs** does nothing. In Did it take? the words were empty because the press never came. Caught once in the act, the test's Firefox gave the page a `mouseup` without its `mousedown`. Neither the recipe nor the server is at fault. The two blocks where it showed press by keyboard now.
- *Expected failures:* all eleven were brought up to date, and none was deleted. Each line states what happens now, and a break that still works is marked `limit`. All seventeen pass. The README says what a failure means. One of them had been pressing Escape with no suggestion open, which empties the kit's field, and had blamed the chips for the lost word.
- *Faults described instead of repaired:* the five slashes are added and the warning is gone. **Clear** is out of the form that One and a half prints. The specimen keeps it, to show what a reset leaves to the script.

**Could**

- *Field and tooltip:* both sentences reworded as asked.
- *The author's questions:* the workflow points to the twelve in the map.
- *The check against the Authoring Practices:* linked from [What to decline](../map.md#what-to-decline), with the four things that have no row.
- *Reading a little HTML very closely:* partly done, and the rest dropped. The anchor without an `href` is in [A place](../recipes/place-answer-or-view.md), and the date under the name is now observed. Nobody was asked to predict the others.
- *One act, several words:* not changed in the recipes. The words stand in three specimens and their probes, and no argument depends on them. [What several of them share](../recipes/README.md#copying-the-code) says to use Remove and Restore in one app.
- *Length:* the old answer is now [a recipe of its own](../recipes/what-i-asked-for.md), which makes nineteen. The other long ones wait for the plans, as proposed.
- *`undefined/`:* the folder is gone, and the probe takes pictures only when `SHOTS` is set.

**The probes, once more**

After the repairs every probe of the recipes ran once in the three engines, except the two that cut the connection ([wire](../probes/recipe-did-it-take-wire.mjs)), which nothing here touches. All pass now. Three had to be corrected first, and no recipe changed because of them:

- *Did it take?*: the lost press, above. Twenty more runs of the two blocks in Firefox lost none.
- *The search with links:* the test's WebKit now hangs on a middle click. The probe says so and goes on. An earlier run had seen a new tab, so that point is open.
- *What the sources say of a list:* `datalist.options` leaves out a disabled option in Firefox. The recipe's own check gives the same answer either way.
