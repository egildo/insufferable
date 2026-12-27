# Working

What a person does once the reading is over: presses a command, chooses records, corrects a figure, moves between panes, changes a document and wants it back as it was.

Most of what follows comes down to one question from the essay: what have I committed myself to? The kit is good at letting someone look around without committing. It is weaker at the two ends of the act. Before it, a control can promise a different set of things from the ones in view. After it, the place where the person was standing can disappear.

**How to read the rows.** The words in italics, the dispositions, the browsers and the author's tools are explained once, on [the map](../map.md#how-to-read-a-row). “The studio benchmark” is [our page](../../../dev/studio.html); the BelType studio is the app.

The notes behind the rows: [one press](../notes/map/working-one-press.md), [finding a command](../notes/map/working-finding-a-command.md), [chosen records](../notes/map/working-chosen-records.md), [cells and columns](../notes/map/working-cells-and-columns.md), [places that move](../notes/map/working-places-that-move.md), [taking back](../notes/map/working-taking-back.md), and the walks through [the ledger](../notes/walks/ledger.md), [the document](../notes/walks/document.md) and [the notebook](../notes/walks/notebook.md). Where I say “I tried”, the evidence is [a probe of my own](../probes/working-lead.mjs). The repairs were tried on altered copies of the modules, [in one file](../probes/map-repairs.mjs).

## What comes first

The first four are at work in the author's tools, by their markup. The others were met in specimens and walks.

| Failure | What goes wrong | Where |
| --- | --- | --- |
| Loses the place | The window narrows and the pane someone is typing in closes; the next letters go nowhere. Two tools use the shell | [Places](#what-is-left-when-the-place-goes) |
| Loses the place | Undo runs out, the button is disabled, and the focus falls off the toolbar. Practical-pig has this button | [The press](#did-it-take-and-am-i-still-on-the-button) |
| Shuts out | A list whose order changes only by dragging. Practical-pig has one | [Read, work or write](#am-i-reading-this-working-it-or-writing-in-it) |
| Shuts out | The splitter answers a pointer only when it is dragged | [Places](#what-is-left-when-the-place-goes) |
| Misstates a choice | Select all ticks a second checkbox that means something else | [Which ones](#which-ones-did-i-choose) |
| Misstates a choice | A list drawn again puts the focus on a different order; the next key acts on it | [Which ones](#which-ones-did-i-choose) |
| Loses work | **Take theirs** replaces what the person had typed, and the browser's undo does not bring it back | [Taking back](#who-can-take-it-back) |
| Misstates a choice, and may lose work | Select all ticks the rows a filter has hidden, and a form sends them | [Which ones](#which-ones-did-i-choose) |
| Does nothing, silently | Inside a form, the documented Bold, sort button and tabs are dead | [The press](#did-it-take-and-am-i-still-on-the-button) |

## Which ones did I choose?

“All” is the most dangerous word in a table. It may mean the rows I can see, the rows in this page of the list, the records that match my search, or every record there is. The header's checkbox knows only one of these: the enabled boxes in the document. When a filter hides rows with `hidden`, that set and the one in front of the person come apart. With 1,000 rows loaded and 12 showing, one press and Delete send all 1,000.

The kit cannot know which “all” was meant. It can refuse to promise more than the eye can check. **The header's box should speak for the rows that show.** The grid already decides which rows those are, so the kit has the rule and uses it for walking but not for choosing. Every larger “all” is a sentence with a number in it, and only the app can write that: “Select all 1,000 orders”, “3 more chosen, not shown”.

| A person says | Evidence | The least that serves, and its limit | The kit today, and who owns the rest | Disposition |
| --- | --- | --- | --- | --- |
| “Show me the unpaid ones. All of these. Delete.” | *Specimen*: the ledger walk, with a filter the walk supplied | The filter hides the row **and disables its box**. The header starts clear, Select all takes the two rows showing, the form sends those two, and an earlier hidden tick is still there when the filter goes. With `hidden` alone nothing warns | [Table](../../../src/components/table.md) says “every enabled box”, which is true and is not what a person expects. The app owns the filter | Repair: [one definition](#the-definition). The app writes both attributes, before and after it |
| “Tick two here, search again, tick two more. Print the four.” | *Hypothetical* | The same table, but the hidden rows stay enabled, and the form sends them. The app says how many are chosen out of sight | The app's sentence, beside the button | App. The number is owed whenever a ticked row is out of sight |
| “Select these for printing. Leave their paid flags alone.” | *Specimen*: the Quince study, and [the membership probe](../probes/table-membership.mjs) | Separate boxes work. The bulk box needs to know which box speaks for the row | The script takes every box in the body; the tint and the bar look in the first cell | Repair, by the same definition |
| “I was about to tick 42.” The list is drawn again | *Specimen*: the ledger walk, where the focus moved to the box of 43 | The app moves the rows it has, and does not build new ones. A row that is moved keeps the grid's focus | The grid follows the place when the row is gone. That is right after a removal and wrong after a redraw, and the element cannot tell them apart | App; a sentence in `table.md` |
| “All of them, not just this page.” | *In use*: practical-pig's “Select all 12” draws its number from what is related and not from what is listed | A button with the number in its words. Absent rows have no box, and nothing in HTML stands for them | Nothing, rightly | App |
| “I went back, and one was ticked.” | *Specimen*: the ledger walk | In Chromium the row's tick is restored and the header's box shows clear over it; in the other two it is right. Reasoned: Chromium restores after the element has counted | The element could count again when the page is shown, and after a reset, which leaves the same false mark in all three engines | Repair: it counts again in both cases |
| “Is this still in order of weight?” after adding a batch | *Specimen*: the notebook, where the study resets the mark itself | The app writes `aria-sort="none"`, or puts the row where it belongs. On one page of a longer list the app does the sorting: the kit's own sort put rows 16 to 943 “in order” on a list that starts at 0 | The mark stays. The element cannot know whether the app put the row in its place | App; a sentence in `table.md` |
| “Give me these as a file.” | *Hypothetical* | A submit button, which carries the ticked boxes. A link with `download` carries none (reasoned) | Nothing to add | Native |
| “What is this table, and what does it come to?” | *Specimen*: the invoice on [the table's page](../../../dev/table.html) | A `caption`, and a `tfoot` for the total. When a filter is on, the total must say of what: the rows that show, or all | Table draws both, and its document shows the caption only | Native. Show a `tfoot` in the document |

**The near miss.** The first two rows of the table have the same markup and the same filter. In the first the filter narrows the *choice*; in the second it only narrows the *view*, and the choice goes on accumulating. The person's sentence tells them apart, and the page must, because a wrong guess in one direction deletes what was never seen, and in the other forgets what was deliberately ticked. Two attributes hold the difference: a row that leaves the choice is hidden and its box disabled; a row that leaves the view is only hidden.

### The definition

**The header's box speaks for the enabled box in the first cell of each row that shows.** The tint and the bar already read the first cell, so only the script has to change, by one selector. In the three engines Select all then took the rows showing and left the hidden rows and every *Paid* box alone.

It does not cure everything, and the difference matters. Tick order 3, filter it away, press Select all. If the filter wrote only `hidden`, the header reads as fully ticked and the form still sends order 3, which nobody can see. If it also disabled the box, the form sends what shows. So the definition mends the press. The two attributes, or a number in words, mend what was ticked before. The document needs both sentences.

Two limits. A row hidden by a stylesheet is still taken, and so is a box in a table nested in the first cell. I found no table with a header's checkbox in the author's tools, so nothing in use would change.

**What would change my mind.** A table with folded groups, where someone expects “all” to include the closed ones. I would still make the app say so. And a table whose first column holds independent flags, which would need a way to say which box is the row's.

**Read next:** [All of these, and only these](../recipes/all-of-these.md).

## Am I reading this, working it, or writing in it?

Three tables can look the same and ask for three keyboards. A table that is read needs none of its own. A table that is worked, ticking and opening down many rows, needs the arrows, and the grid earns its place there. A table that is written in needs its arrows back, because they belong to the caret and to the number in the field.

I expected editing to be the grid's next step. The evidence went the other way. To correct three weights took 8 presses in a plain table and 6 in the grid, and the saving came only from passing over each row's other controls. In WebKit, whose Tab skips links and buttons anyway, it was 3 against 6. The grid's arrows never enter a field. Down, the natural key for “the next order”, changes this order's weight. So the least answer is an ordinary table of labelled fields inside a form. I tried it whole: an empty weight is refused with the focus on it, and one Enter saves the three.

| A person says | Evidence | The least that serves, and its limit | The kit today, and who owns the rest | Disposition |
| --- | --- | --- | --- | --- |
| “How much did we take from Vranja?” | *Specimen*: the plain table in the ledger page. *In use*: tabularius and practical-pig have plain tables only | A native table with a `th scope="row"` in each row. The worked example has none, so (reasoned) going down a column may not say whose figure it is | [Table](../../../src/components/table.md), without `grid` | Compose, as built; repair the example |
| “Down the list, tick, tick, open that one.” | *Requested*: [the worked table](../../../dev/table.html#worked), built when someone asked | The grid: one Tab stop where the plain table has fifteen | `grid` | Compose, as built |
| “Three of these weights are wrong.” | *Hypothetical* on a page of the kit's. The BelType studio edits the cells of its document's tables | A plain table in a form, each field named by its row and its column through `aria-labelledby`. Its limits: a Tab stop for every field, and that column does not sort, because an input has no text to sort by | Nothing needed for the entry. Sorting could read a field's value; nobody has asked | Compose; an example |
| “What sits beside it? Don't move me.” | *In use*: the trees of practical-pig and the BelType studio, where the arrows look and Enter chooses. In tabularius the app makes the arrows choose, because a file seen costs nothing. It costs a step of Back for every arrow, since the app writes the address each time (reasoned from its source, observed on a copy) | A nested list of links, if each line is a place to go. It has no way to look at a line without a Tab stop for each. Where choosing moves something, as it moves a caret, a tree: the arrows look and Enter chooses | [Tree](../../../src/components/tree.md) keeps the two apart. Its limits: typing never reaches a line in a closed section, and a tree drawn again forgets the line one was looking at. The app marks the chosen thing in the document | Compose, as built |
| “I am walking the grid and one cell has two buttons.” | *Requested*: left open in the [ruling on the grid](../../../decisions.md#a-table-that-is-worked) | Tab from the cell reaches them, and then runs through the buttons of every row. [WAI-ARIA](https://www.w3.org/TR/wai-aria-1.2/#gridcell) says authors *should* give a way into such a cell; Enter and Escape are only the Authoring Practices' convention. The better answer is a column for each control. A menu button in the cell has one stop, but in a grid Down also opens the menu of the row it leaves | Tab, and no more | Defer the way into a cell. Repair the menu, which should ignore a key already taken |
| “Hide the date on a small screen.” | *Specimen* for a plain table: the notebook does it at 390 px. *Hypothetical* for a grid | A media query. In a grid it can hide the cell that holds the only Tab stop, and then Tab passes the grid by. Writing `hidden` on the cells works, but a media query cannot write an attribute | The element watches `hidden`, and not what a stylesheet hides | Native in a table that is read. In a grid, a sentence in `table.md`: let the box scroll sideways instead. Mend the Tab stop when the element is open |
| “Keep the names in sight while I go right.” | *Hypothetical* | `position: sticky` on the first column, in the app's CSS. I tried the finish: it needs a ground, or other text shows through, and a layer order for the corner. In a grid some cells still land under the held column, even with `scroll-padding` as wide as it, except in WebKit | The header is held only when the app gives the box a height; on a long page it scrolls away. `table.md` says the first and should say the second | Compose for a table that is read. For a grid, defer |
| “This one goes first.” | *In use*: practical-pig's list of chosen things is reordered by dragging, and by nothing else | Choose the row, then press Move up in a pair of buttons **beside** the list. A button in each row climbs away from the pointer, and a second click undoes the first. The script moves the neighbour and not the chosen row, so the focus never leaves | Nothing. The grid keeps the focus either way | Compose; a line in the recipe. Report it to practical-pig |
| “Open Orchard, then the crates inside it.” | *Hypothetical*: no observed job was found | A `tbody` for each group with a heading row, or a tree beside a flat table. A treegrid is for nested parts that must also be compared by column, and its guidance warns of uneven support (read) | Nothing | Defer |
| “I have five thousand of these.” | *Hypothetical*, measured | Pages, or a search. A plain table of 5,000 rows loaded in 0.4 s and a grid key took about 24 ms, in Chromium on a fast machine. Only Select all was slow, 0.7 s. Drawing rows as one scrolls gives up Find, print and copy for the rows not drawn (reasoned) | Nothing | Defer |

**Two near misses.** Looking and choosing: along the notebook's tabs the arrows may choose at once, because a panel seen costs nothing. In a document's structure they may not, because a caret moved is a place lost. Tabularius and practical-pig use the same tree and answer differently, and both are right. One fact decides: does arriving commit the person to anything?

Ticking and weighing. A checkbox takes one press and leaves the arrows alone, so a grid may take them. A field needs them, so a column of fields stays out of a grid. That tells where a grid can go, and not whether it pays. It pays by the controls the person can pass over: with a checkbox alone in each row it saved two keys of sixteen, and with a checkbox, a link and a button, twenty-six of forty ([counted](../recipes/read-work-or-write.md)).

**What would change my mind on editing.** I wrote that nobody had been found who corrects figures all afternoon. There is somebody, in the BelType studio. Its cells open on Enter or on a letter, Enter goes down and Tab goes on, Escape leaves the old value, and a refused text keeps the box open with the reason under it (read, `table-cells.js`). It is built on that editor's document and not on the kit's grid, so it asks nothing of us today. It does say what the keys should be, if a table of the kit's is ever written in.

**Read next:** [Read it, work down it, or write in it](../recipes/read-work-or-write.md), and [Let me look around before I choose](../recipes/look-before-choosing.md) for the tree.

## Did it take, and am I still on the button?

HTML has a complete answer to “which button did I press”: the pressed button's name and value travel with the form. It has a poor answer to “not twice” and none at all to “not now, because”. The family of [telling](./telling.md#is-it-still-going-and-what-can-i-do-if-it-is-not) holds the wait and the second press. What is left here is the button itself, and two faults around it. Reset is [with the answers](./answers.md#who-says-no-and-do-the-words-stay).

The first fault is a missing word in our own examples. A `<button>` with no `type`, inside a form, submits it. The kit then writes `command` on it, and by [HTML's rule](https://html.spec.whatwg.org/multipage/form-elements.html#the-button-element) a button with a command and no type, inside a form, does neither thing. So the documented toolbar submits the form before the script arrives and is dead afterwards. The scout found this in the toolbar. I tried the sort button and the tabs, and they are dead inside a form too: nothing is pressed, sorted or shown. The chip's remove button, as [its document](../../../src/components/chips.md) shows it, is another. [The properties page](../../../dev/properties.html) writes the type on every such button, and works.

| A person says | Evidence | The least that serves, and its limit | The kit today, and who owns the rest | Disposition |
| --- | --- | --- | --- | --- |
| “Bold does nothing.” Nor does the sort, nor the tab, in a form | *Requested*: the format toolbar; the fault was seen in a probe | `type="button"` in the markup. It cures three things at once: the submit before the script, the dead button after it, and Firefox sending nothing when Enter is pressed in a field. With it on the sort buttons, Enter saved in all three engines | [Toolbar](../../../src/components/toolbar.md), [table](../../../src/components/table.md) and [tabs](../../../src/components/tabs.md) show bare buttons and write the command. None mentions a form | Repair: the elements that write `command` and find no `type` write `type="button"` too, since a sentence does not reach markup already copied. And the examples. Written after the script, it revived all three; by the same rule it changes nothing else (reasoned) |
| “Undo, undo, undo. Where am I?” | *In use*: practical-pig's toolbar disables Undo when nothing is left (read) | `aria-disabled="true"`, with the handler ignoring the press. The focus never falls, so no app has to move it. With `disabled` the browser drops it on the body, whatever the element does | The toolbar takes its Tab stop off the button under the focus, so Tab goes to Redo and the arrows cannot come back. Two conditions, in the three engines: the stop stays on the button that has the focus, and when every button is unavailable the first of them keeps the stop | Repair: both conditions, and `aria-disabled` on Undo in the examples. A button with `disabled` stays the app's to look after |
| “Print these.” “No, discard these.” One form | *Hypothetical* | Two submit buttons with a `name` and a `value`; `formaction` if they go to different places. Disabling the pressed one during `submit` drops its name, and the server cannot tell which it was | [Button](../../../src/components/button.md) | Native |
| “Why is this grey?” | *In use*: practical-pig writes “in the app only” inside the item, and the BelType studio writes the reason beside each command it withholds | A visible sentence, in the button or near it. A description alone draws nothing, so it reaches neither a finger nor most eyes. A button that must be found and explained is not `disabled` | Nothing to add | Native. For a menu, [the next group](#how-else-can-i-get-at-it) |

**The near miss.** Submit and toggle look alike in a row of buttons. The one that submits needs a name so that the server knows; the one that toggles needs `type="button"` so that the server never hears.

**What would change my mind.** If writing `type` from the element turned out to break a page that relies on its absence. I have not found one, and by the rule there cannot be one while the command is there.

**Read next:** [I pressed it. Did it take?](../recipes/did-it-take.md) It begins with the button and goes on to [the wait](./telling.md#is-it-still-going-and-what-can-i-do-if-it-is-not). The focus that falls is in [Put me back where I was](../recipes/put-me-back.md).

## How else can I get at it?

A person should be able to see a command, press it, and later learn a faster way. Shortcuts, a menu at the pointer and a search over commands are faster ways. They go wrong when an app gives a command no button. Each then leaves somebody out: the finger, the person who does not know the key or the name, the page without its script.

A split button is different in kind. It is two named buttons in plain sight, and nobody is left out by its construction.

| A person says | Evidence | The least that serves, and its limit | The kit today, and who owns the rest | Disposition |
| --- | --- | --- | --- | --- |
| “Print. Or rather, let me see the other ways.” | *Hypothetical* | Two buttons, the second named “More ways to print” and opening a [menu](../../../src/components/menu.md). Keys, Escape and return all worked | Everything needed. In a *vertical* toolbar Down does two things at once, moves on and opens the menu, because the menu ignores a key already taken | Compose; repair the menu's one line |
| “Right-click it.” | *In use*: practical-pig, on the drawing and on a row of files. The BelType studio opens the system's own menu | The kit's menu, opened by the app at `contextmenu`, and **after the release** if a pointer is still down. Links, fields and selected words keep the browser's own menu. Practical-pig waits for `pointerup` and the right button instead, which on a simulated long press opened nothing. It answers Shift and F10 as well, passes the row as the menu's `source`, and puts the focus back on the row (read). A real finger was not tried | [Menu](../../../src/components/menu.md) lists it as not built, and carries it well | App, with a paragraph in `menu.md`. Always a second road |
| “I always press the same key.” | *In use*: single letters in practical-pig and tabularius, chords in the BelType studio | The app's listener. A single letter must be [possible to turn off or change](https://www.w3.org/WAI/WCAG22/Understanding/character-key-shortcuts.html), or work only on the focused part (read). It also collides with typing and with the tree's search by letter: both tools stop the letter on its way to the tree | The app chooses, writes and listens. `defaultPrevented` tells it that a widget has used the key this time | App, with the example telling asks for |
| “What was it called? Something about crop marks.” | *In use*: the BelType studio has such a search, on parts of its own | A dialog holding a [combobox](../../../src/components/combobox.md), whose choice presses the button of that name. The app must tell a choice from a leaving, or a command typed in full runs when the person presses Close: [the recipe](../recipes/what-else.md#the-faster-roads) has the lines. It also empties the field | Everything needed | Compose, today |
| “There are too many buttons to fit.” | *Specimen*: the toolbar at 320 px | It wraps, and every button can be reached | An overflow menu is not built | Compose, as built |
| “Why can't I reach Paste?” | *In use*: practical-pig's menu says “in the app only” on an item the arrows pass over | `aria-disabled="true"` on an item that can be reached and refuses; `disabled` on one that is out of play. The Authoring Practices [keep such items reachable](https://www.w3.org/WAI/ARIA/apg/practices/keyboard-interface/#focusabilityofdisabledcontrols) in a menu, tabs and a tree, so that they can be discovered (read; guidance, not a requirement) | Menu, tabs and toolbar pass over both. Changed in a copy of the menu, the arrows stopped on the item and Enter on it did nothing. A press on a `disabled` item drops the focus to the page while the menu stays open | Repair, after [a decision](../map.md#for-the-author) |
| “Bold, italic, and the size.” | *Hypothetical* | A `select` beside the buttons. Two Tab stops instead of one, and the arrows on the select stay its own | The walk skips the select and says so | Compose, as built |

**The near miss.** A menu under a split button and a menu at the pointer hold the same items. The first has an opener that can be seen, named, focused and returned to. The second has only a place on the screen, so the app must lend it one: the row it was opened on.

**What would change my mind.** I had asked for an app with six actions on each row and no room for a button. Practical-pig's drawing is stronger: there is no row at all. The kit still need not build it. The tool did in some twenty lines what the element would do, and the hard part, what lies under the pointer, is the app's.

**Read next:** [What else can I do with this?](../recipes/what-else.md) Twice in this family the better answer is one menu button in the row, so that button deserves its recipe. The search over commands is its last example.

## What is left when the place goes?

I expected hiding a pane to lose something. The half-typed word survives, and so does the scroll, in every case that ran. What is lost is the person. The platform drops the focus when its element is hidden; the kit adds that it hides the pane *unasked* when the window narrows. Someone who enlarges the text to read what they are typing can cross that width (reasoned), and the next letters go nowhere.

The [ruling on the narrow shell](../../../decisions.md#the-narrow-shell) closes the open panes so that an overlay does not cover the document unasked. It is a good reason, and it assumes that the person is in the document. If they are in the pane, the pane is where they are working, and it should stay. I tried the least form on a bare page: the pane becomes a popover and is shown in the same step. The focus and the word stay, and typing continues, in all three engines. Escape then leaves the focus on the body. [A fuller form](../recipes/keep-this-beside-me.md#the-window-narrows-while-someone-types), fifteen lines on a copy of the shell, sends it to the dock's button, and was tried in the three engines.

| A person says | Evidence | The least that serves, and its limit | The kit today, and who owns the rest | Disposition |
| --- | --- | --- | --- | --- |
| “I made the window smaller and my field went away.” | *In use* as a layout: tabularius keeps its find field in such a pane, and practical-pig its editable values. The fault was seen on [the shell page](../../../dev/shell.html) | Nothing an app can do gracefully: the element closes the pane by itself. Widening again also takes the focus from the field to the dock's button, in Chromium and Firefox | [Shell](../../../src/components/shell.md) | Repair: the pane that holds the focus stays open. It amends a ruling, so the author decides |
| “I closed the pane. Where am I?” | *In use*: the BelType studio's pane has a Close inside it, and the app gives the focus to the button that opens it again. *Specimen*: Close Styles in the studio benchmark names no target | The dock's button, which stays under the pointer and the focus. A close button *inside* the pane loses the focus, and it scrolls away with the pane's head. If there must be one, the app also focuses the dock's button | The dock does it well | Compose; repair the benchmark |
| “Escape.” In a pane laid over the document | *Specimen*: the shell page | The pane closes and the focus goes to the dock's button. But on the way the toolbar tries to open the pane again, and the browser throws an error, in all three engines. The person sees nothing wrong | `toolbar.ts`, when the focus comes back | Repair |
| “A little wider.” With a finger, or a hand that cannot drag | *Specimen*: a tap on the bar does nothing. *In use*: ten splitters in practical-pig, three in tabularius | A button. I tried one in the pane's head that adds to the splitter's `value`: the pane follows. WCAG accepts another control if it does the same job, and says that [a key alone does not count](https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html) (read). Showing and hiding the pane is a different job | [Splitter](../../../src/components/splitter.md): arrows and dragging; a click does nothing | Compose: Wider and Narrower in the shell's example. A new part only if two apps write it |
| “From the document to the structure, without the mouse.” | *Specimen*: 5, 6 and 3 presses of Shift and Tab | The landmarks, for a screen reader. A link at the top, “Skip to the document”, where many controls stand first: on the shell's own page it saved one press. A plain one overwrites what the app keeps after the `#`, and [the recipe](../recipes/keep-this-beside-me.md#from-pane-to-pane) has one that does not. F6 already means other things in Chrome on Windows and in VS Code (read) | The panes are named landmarks. On the shell page the Styles pane points at a heading that does not exist, so it and its splitter have no name | Compose; repair the page. F6 stays unbuilt |
| “Two letters open at once.” | *Hypothetical* | Browser tabs or windows. Each has its address, its Back and its own unsaved work, and the system tiles them. Tabs inside the page lose all of that at once (reasoned) | Nothing | Native. Defer the rest |
| “I pressed Space to choose, and everything jumped.” | *Specimen*: a tree row in the studio benchmark, about 730 px; a grid cell in the ledger, about 475 px | Nothing for the app. Enter chooses in the tree; Space is left to the browser, which scrolls | [Tree](../../../src/components/tree.md) and table leave the key alone | Repair in the tree. In a grid cell with no control, decide with the tree |

**The near miss.** Hidden and closed. Hiding a pane keeps everything in it, so no question is owed. Closing a *document* may lose work, and then the question is the app's. The BelType studio draws the line exactly there. It writes into the document what the pane still holds, closes without a word if that worked, and asks only when some of the text could not be taken (read).

**What would change my mind about the narrow pane.** If a pane kept open at a narrow width hid something the person needed to see at that moment. The way back is one Escape.

**Read next:** [Keep this beside me, then put it away](../recipes/keep-this-beside-me.md).

## Who can take it back?

The browser's undo is better than anything we would write, and it is fragile. It remembers what the person typed. The first time a script writes into the field, that memory is broken: in Firefox undo does nothing, and in Chromium and WebKit the next redo produces a text nobody typed. So there is a clear line. **While only the person writes, undo is the platform's. From the first value the app writes, the history is the app's.**

Our own example crosses the line without saying so. The conflict notice offers **Take theirs**, the page writes the field's `value`, and the person's words are gone. A scout and the walk through the document found this separately.

| A person says | Evidence | The least that serves, and its limit | The kit today, and who owns the rest | Disposition |
| --- | --- | --- | --- | --- |
| “That was a slip.” | *Specimen* | Command and Z, in a field that no script has written | Native | Native |
| “Take theirs. No, wait, I had typed 140.” | *Specimen*: the studio benchmark and [the properties page](../../../dev/properties.html) | The app keeps the replaced words and offers them back where the notice stood. Inserting the text as if typed, with the old `execCommand`, let undo restore it in Chromium and Firefox, but WebKit went back too far, so it is not enough. The app also has to place the focus, on the notice. Today it falls to the body in the benchmark, and to the field on the properties page | [Properties](../../../src/components/properties.md) and [callout](../../../src/components/callout.md) say the app owns the value. Neither says that something is lost | App, with a recipe; repair the two examples |
| “Put it back as it was before I started.” | *Specimen*: the reset in a property row, which sends nothing in the benchmark | The same loss by another button, and the cure of the row above: the app keeps the replaced words. If the app has a history, reset is one step in it | The app | App |
| “Undo.” And words vanish from another field | *In use*: the BelType studio met it, and refuses an undo sent to a field without the focus. *Specimen*: Chromium and WebKit, after ticking a checkbox | One history for the whole document. The app can cancel the browser's undo while there is something to undo. After that no event comes, so it must also listen for the key | Nothing. The kit ships no store | App |
| “Make these words bold.” | *In use*: the BelType studio's editor. The study tried the benchmark's format toolbar | A toolbar, and the app's editor. After a click the words are still chosen but the focus is on the button, and typing does nothing (in WebKit it replaces the words). The app gives the focus back to the text | [Toolbar](../../../src/components/toolbar.md). The editor itself is a large thing, and not ours | App; a paragraph in `toolbar.md` on giving the focus back |
| “Which of these two paragraphs do I keep?” | *Hypothetical*, transferred from the benchmark's conflict | Both, whole, side by side or one above the other, each with its button. The kit's notice does this for a short value | Callout, two buttons | Compose |
| “What did she change in it?” | *Hypothetical* | `ins` and `del`, for the eye. By ear the marks may be lost: one tester reports that VoiceOver on the Mac does not convey them (read). A list of changes in words serves both | Not looked at | Defer. The app computes the difference |

**The near miss.** Keeping one of two versions, and accepting some of the changes. The first needs both texts whole. The second needs the differences named one by one. A single text full of coloured marks looks as if it did both, and is good at neither.

**What would change my mind on the notice.** Nothing about ownership. But if two apps write the same “your words, put back” line, the notice should gain a documented third state.

**Read next:** [Take it away, and let me have it back](../recipes/let-me-have-it-back.md), which joins this to [the removed record](./telling.md#can-it-be-taken-back): one question, who still holds the old thing.

## Is it written here, or does it come from elsewhere?

The property row asks a question before the value: shall this be written at all? The mark answers it well. What the row cannot say is where the value on show comes from when the mark is clear, and one native control makes it say something false.

| A person says | Evidence | The least that serves, and its limit | The kit today, and who owns the rest | Disposition |
| --- | --- | --- | --- | --- |
| “It is bold, but I never said so.” | *Specimen*: in the benchmark an unmarked row shows 700 and does not say whence | A few words in the row: “from `.name`”. In the snapshot of the accessibility tree nothing said “inherited” | [Properties](../../../src/components/properties.md) has the mark, and room for a notice. It documents no place for the source, and beside a long name the words squeeze the value | Repair: one rule in the stylesheet, and an example with the words |
| “Say it here too, though it is the same.” | *Specimen*: an unmarked 11 and a declared 11 differ only by the mark | The mark, which is a real checkbox and has its own name | Properties | Compose, as built |
| “No colour of its own.” | *Specimen*: an absent colour reads `#000000` | A colour input cannot be empty. While the mark is clear, show words in its place. Otherwise the row claims black | Nothing says so | Repair the example |
| “Take the declaration off.” | *Specimen*: the chip and the mark | Clearing the mark omits it; emptying the field does not say which was meant. The app decides, and the row should show it | The app | App; settle it in the recipe |

**The near miss.** An empty value and an absent one. The first is an answer and the second is silence, and the document that comes out is different.

**What would change my mind.** The BelType studio's amendments pane has solved half of it (read, not run). Each control rests on the value the paragraph has now, greyed. Touching it marks the row, only marked rows are written, and *reset* puts one back to rest and leaves the focus on its control. That pane does not say where the resting value comes from. The studio's other inspector does, in words: from X, overrides X, computed (read, `store-inspector.js`). [The recipe](../recipes/whose-value.md) follows it.

**Read next:** [Is this written here, and may I change it?](../recipes/whose-value.md).

## Where the sources disagree

| Question | One side | The other | My reading |
| --- | --- | --- | --- |
| What does Select all take? | `table.md`: every enabled box | The ledger walk: a person means the rows shown | The rows shown. Larger sets are the app's, in words |
| Should the narrowing shell close every pane? | The ruling of 30 October: an overlay must not cover the document unasked | The probe: it takes the field from under the person's hands | Close them, except the one that holds the focus. For the author |
| Does the grid need Enter and Escape? | WAI-ARIA's *should*, and the grid pattern | The scout: a plain table does as well for typing | Not yet. The BelType studio shows which keys, if it comes to that |
| What is enough beside dragging the splitter? | The scout on other conditions: a button that shows and hides the pane may do | WCAG: [the same functionality](https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html), so other widths too | Two buttons that change the width. Settled by the text |
| Does a menu at the pointer close when the button is released? | The scout: always | My run: Chromium and WebKit keep it if it lies under the pointer; Firefox closes it | Both saw true cases. Opening after the release settles it |
| Why does a command run twice from the search? | The scout: closing the dialog sends the second `change` | My run, and the scout on suggestions: leaving the field does, with no dialog | The app empties the field, and hears it once |
| Will `scroll-padding` clear the held column? | The scout, reasoned: try it | My run: not reliably, in Chromium and Firefox | Defer in a grid |
| Which buttons are dead in a form? | The scout: the toolbar's toggles and disclosures | My run: the sort button and the tabs as well | Every button the kit gives a command |
| Whose is a lost undo? | The plan leaves undo to the editor | Our own examples cause the loss | The app's, but the examples must say so |

## Still unknown

- What a screen reader says: for a grid cell without a row header, a focus that falls to the body, a description on an unavailable button, `ins` and `del`.
- Installed browsers: undo in Safari above all, the header's box after Back in Chrome, and whether Firefox ignores Enter past a command button outside Playwright.
- A finger: whether a long press raises `contextmenu`, and the splitter.
- WebKit's behaviour when the shell is resized. Under Playwright it varied from run to run.
- Whether someone correcting a column expects Enter to go down. Watching one person would tell.
- Where the 0.7 s of Select all on 5,000 rows goes.
