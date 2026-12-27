# Review: four recipes on lists and commands

Reviewed: [All of these, and only these](../recipes/all-of-these.md), [Read it, work down it, or write in it](../recipes/read-work-or-write.md), [What else can I do with this?](../recipes/what-else.md) and [Let me look around before I choose](../recipes/look-before-choosing.md), each with its specimen, against [the exit conditions](../../../docs/next/1-recipes.md#what-to-write-down) and [What good looks like](../orchestration.md#what-good-looks-like).

## Verdict

In all four, a reader can choose between the alternatives and predict the result. What each page says about itself held wherever I tried it. The faults are at the edges: where a script meets something else on the page, and where a neighbouring recipe says otherwise. Three must be mended before anyone copies the markup.

## Sound, leave alone

- I ran again the probe that reads each recipe's own markup: [all of these](../probes/recipe-all-of-these-lead.mjs), [the repairs to the worked table](../probes/recipe-read-work-or-write-repairs.mjs), [what else](../probes/recipe-what-else-lead.mjs), [look before choosing](../probes/recipe-look-before-choosing-repaired.mjs). All four exit 0 in Playwright's Chromium 153, Firefox 155 and WebKit 26.6. Their controls come out the other way.
- I opened the sources behind these claims, and they say what the recipes say: the default button, and Adrian Roselli's advice on Select all; row headers, `aria-sort`, dragging and a grid's reading mode; unavailable menu items, `aria-haspopup`, single-letter keys, site navigation without the menu role, and the order of `contextmenu`; selection that follows the focus, for trees and in general. Guidance from the Authoring Practices is called guidance.
- The filter that narrows the choice and counts in words. The rule that what she does in a row decides who owns the arrows. One menu for each row. Enter to choose in a tree.
- Hiding a column of a grid with a media query does make Tab pass the table by. The recipe gives no evidence for it. I saw it in the three engines, with the visible column as the control.

My own trials below used the recipes' code blocks, read from the files, in the same three engines unless said. The scripts are not kept in the study; each finding says how to repeat it. I did not try the repairs, except where a finding says so.

## Must

### What else: Close runs the command

*Where:* `recipes/what-else.md`, “The faster roads”, the search over the commands.

The script listens to a bare `change`. A command typed in full therefore runs when the person only leaves the field.

*Observed:* open **Find a command**, type `Print`, press **Close**. The page says “Print: the whole list.” Tab does the same. With `Prin`, Tab runs nothing. A person who changes her mind and closes the search has printed.

[I may type one you have never stocked](../recipes/one-you-never-stocked.md) already warns of this, about this very markup, and says to listen with its `onCommit`. The two recipes contradict each other.

*Repair:* use `onCommit` in the block, or print its few lines there. Add “typed in full, then Close” to the lead's probe, with the present block as the control.

### Look before choosing: the script takes the mark off the site's menu

*Where:* `recipes/look-before-choosing.md`, “The document”, the function `mark`.

It walks every link in every `nav`, and removes `aria-current` from each one that is not the exact address.

*Observed:* put the site menu of [A place, an answer or a view](../recipes/place-answer-or-view.md) above this block, with `aria-current="page"` on Pantry, the page that is open. With no fragment, Pantry's `page` becomes `location`. At `#jars` Pantry has no mark at all. Without the script it keeps `page`.

So a page that follows both recipes stops saying which page it is, and nobody sees an error.

*Repair:* look only inside this list, by its name or an `id`, in the recipe and the specimen. Add the site menu to the probe.

### Look before choosing: it draws “where you were sent” as “where you are”

*Where:* the same script and its line of CSS; “The script only marks the current line”.

The mark comes from the fragment in the address. *Observed:* go to `#jars`, then scroll back to the top, at Fruit. Jars is still bold and still `aria-current="location"`.

[A place, an answer or a view](../recipes/place-answer-or-view.md) says of the same fact, found with `:target`: do not draw it as “you are here”. [The map](../map/reading.md) says it would be false as soon as they scroll.

*Repair:* keep the half that opens the branches, and drop the mark and its CSS. If the author wants the mark, both recipes must say so, and say what it means after a scroll.

## Should

### Read, work or write: the queue sends a step, and its neighbour says to send a place

*Where:* `recipes/read-work-or-write.md`, “Put this one first”, the comment in the script and the sentence that sends the reader to [I pressed it. Did it take?](../recipes/did-it-take.md)

The comment sends `order=43` and `move=up`. The neighbour says that “place 3” arrives twice without harm and “up one” does not, and that some browsers repeat a post by themselves. Its guard, `waiting`, also ignores a press made before the answer, while this script has already moved the row.

*Observed*, in Chromium, with the recipe's block and an imitation server that answers after 400 ms: choose 43, press Move up twice. With a guard like the neighbour's the page shows 43, 41, 42 and the server holds 41, 43, 42. Without it they agree. One “up” received twice moves the row two places (reasoned).

*Repair:* let the script send the place the row now has, and say that this form does not take the `waiting` guard. Without script the step can stay, since the server answers each press with the page.

### Look before choosing: filing a note is an answer, and the lesser answer was not tried

*Where:* “When it must be a tree”, “Plain HTML ends here”.

The example is “File this note under”. The server must be told, so by the neighbour's table it is a field in a form. In radio buttons or a `select`, arriving commits nothing until Save, which is what this recipe asks for. The recipe goes straight from links to the kit's tree and does not say what those failed at.

The tree also sends nothing. *Observed:* inside a `form`, with Jam chosen, the form data is empty. The recipe does not say so.

*Repair:* one sentence for radio buttons or a `select` in a form with Save, and where they stop: many levels, or an act at once. One sentence saying that the app must send the tree's choice.

### Look before choosing: the tree before its script

*Where:* the same section.

*Observed*, without the script: a nested list, all open, with nothing in it that can take the focus. So nobody can choose a folder. The markup already carries `aria-selected` and `aria-expanded` on plain list items, where they mean nothing yet. The exit conditions ask for this interval, and the other three recipes give it.

*Repair:* a sentence with the fact, and what a page owes if the script may not come.

### All of these: a second script on the page can stop it

*Where:* `recipes/all-of-these.md`, the script of “The document”.

It is a classic script with `const form` at the top level. [Which of these?](../recipes/which-of-these.md) and [One and a half](../recipes/one-and-a-half.md) do the same. *Observed:* put two of them on one page and the second script does not run at all: “Identifier 'form' has already been declared”. With this recipe second, the filter stays hidden and the count is empty. Alone, or as a `module` beside *Which of these?*, it works.

*Repair:* put the script in braces, as *Did it take?* does, and hand out the one function the app must call, with `window.filter = filter`. The other two recipes need the braces as well.

### All of these: Delete has neither a question nor a way back

*Where:* “The document”, and “The page asks three things of the server”.

[Put me back where I was](../recipes/put-me-back.md) says that an act that asks no question needs a way back. Here one press deletes many orders at once, and the page only links to the recipe on taking things away, in a sentence about removed rows.

*Repair:* a fourth thing asked of the server: Delete keeps what it took, and the page that answers names it and offers it back.

### What else: Delete asks, and does not say why it asks

*Where:* `recipes/what-else.md`, the dialog `ask`.

[Take it away, and let me have it back](../recipes/let-me-have-it-back.md) asks first only when nobody will hold the old thing, and then says what goes and for whom. This recipe asks “Delete Ada's order?” and nothing more, and never links to that one. ARIA also says that authors [should](https://www.w3.org/TR/wai-aria-1.2/#alertdialog) point `aria-describedby` at the message (read). It is the markup most likely to be copied.

*Repair:* add the sentence that says what is lost, and point to it. Add a line saying that a deletion the server can hold needs no question, with the link.

### What else: opening any dialog removes its own `style`

*Where:* the last part of the first script, “Until the menu does these itself”.

The line meant for a menu left at the pointer also runs for every `dialog` in the app. *Observed:* a dialog of the app's with `style="width: 700px"` was 738 px wide alone, and 521 px with this script on the page, its `style` gone.

*Repair:* remove the `style` only when the target is an `insufferable-menu`. The line that focuses the source can stay for both.

### Some “observed” claims rest on probes that only print

[The rules](../orchestration.md#evidence) ask for `expect`, so that a file fails by itself. These would not notice if the fact changed:

| Claim | Probe |
| --- | --- |
| All of these: under the grid's rule the header goes stale when a row is hidden by a class | [membership](../probes/recipe-all-of-these-membership.mjs), which has no `expect` at all |
| What else: a shared menu takes the first row's name, and Chromium reports every button as expanded; 1,800 elements against 805 | [button in a row](../probes/recipe-what-else-button-in-a-row.mjs) |
| What else: on a simulated long press, practical-pig's road opened nothing and still took away the browser's menu | [at the pointer](../probes/recipe-what-else-at-the-pointer.mjs) |
| Read, work or write: 21 Tab stops against one | [arrows](../probes/recipe-read-work-or-write-arrows.mjs) |
| Read, work or write: a long name takes 24% of the width, or 74% | [held](../probes/recipe-read-work-or-write-held.mjs) |

*Repair:* turn the first two into `expect`. The rule for the header's box and “one menu for all the rows is wrong” are decisions that rest on them. The others can wait.

## Could

- **Read, work or write**, “When it is too wide”: give the sentence on hiding a column in a grid its evidence. It has none now, and it is true, as said above.
- **Look before choosing**, “When arrows choose”: “read” is said twice of tabularius with no file named. It is `navigate()` in `src/inspect/app.js`.

## Not checked

Screen readers, installed browsers and touch. The specimens by eye. The strangers' notes, except three on *All of these* and the builder's on *Look before choosing*. The links to products other than Adrian Roselli's article, Handsontable and AG Grid, of which I read only the passages on Enter.

## What was done

Every finding was tried again on the text as reviewed, or read in its source, before anything changed. All but one part of one finding held. The repairs were run in Playwright's Chromium 153, Firefox 155 and WebKit 26.6, each beside the text without it.

**Must**

- *What else, Close runs the command:* repaired. The block and the specimen carry the lines of `onCommit`. “Print” typed in full, then Close or Tab, runs nothing, and Enter runs it once. The [lead's probe](../probes/recipe-what-else-lead.mjs) holds this, with the bare `change` as control. The [trial](../probes/recipe-what-else-trial.mjs) and [its follow-up](../probes/recipe-what-else-after.mjs) cut the specimen's script apart, so their patterns were adapted.
- *Look before choosing, the mark taken off the site's menu:* repaired. The script looks only inside `#parts` and no longer touches `aria-current`. The site menu is in the [probe](../probes/recipe-look-before-choosing-repaired.mjs), with the old script as control.
- *Look before choosing, “sent” drawn as “are”:* repaired. The mark and its CSS are gone, and the recipe says why, with a link to its neighbour. The half that opens the branches stays. Whether a contents list should ever carry such a mark is put to the author.

**Should**

- *Read, work or write, a step or a place:* repaired. The script is told to send the place, and not to take the `waiting` guard. One thing the finding did not see: two places on the road at once may arrive in the wrong order, and then the older one wins. So each is sent after the answer to the last. The [repairs probe](../probes/recipe-read-work-or-write-repairs.mjs) holds this with three controls.
- *Look before choosing, the lesser answer:* repaired, with a sentence on where a `select` or radio buttons stop, and one saying that the tree sends nothing. Radio buttons and a hidden field written by the listener were tried.
- *Look before choosing, the tree before its script:* repaired, in the list under the markup.
- *All of these, a second script on the page:* repaired as proposed. The three functions also became constants, since a function declared in braces still leaves its name outside in a classic script. The two neighbours have their braces from their own lead.
- *All of these, Delete:* repaired, as a fourth thing asked of the server.
- *What else, the question:* repaired, in the recipe and the specimen.
- *What else, the `style` of every dialog:* repaired, with the old line as control in the lead's probe.
- *Probes that only print:* four of the five now judge. Declined for [membership](../probes/recipe-all-of-these-membership.mjs): it has no `expect`, but it judges at its end, from a table named `holds`, and sets the exit code. In a copy where the visibility rule was replaced by the `hidden` rule, it failed on two cases in the three engines and exited 1. The stale header is one of the cases it holds.

**Could**

- *Read, work or write, a hidden column:* repaired, and narrowed. Tab passes the table by when the window narrows with the page open. If the column is hidden from the start, the grid chooses a cell that shows, and Tab lands there.
- *Look before choosing, tabularius:* repaired. The file and the function are named.
