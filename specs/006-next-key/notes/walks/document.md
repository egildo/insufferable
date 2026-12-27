# A walk: edit a document

## The answer

On [the studio benchmark](../../../../dev/studio.html), finding a paragraph and looking around it without selecting are real. After that the page mostly illustrates: selecting moves nothing else, declarations reach no document, and nothing is saved. The controls also lose whether a property is written here or comes from elsewhere, and partly lose whether it is empty or absent.

## What I saw

*Observed* means [the probe](../../probes/walk-document.mjs), in Chromium 153.0.8010.12, Firefox 155.0 and WebKit 26.6 under Playwright, window 1600 wide, alike in all three unless said. WebKit needed an adapted copy of the page. The [values study](../../../002-token-refinement/studio-values.md) maps looks to tokens and describes no operation (*read*).

| The person | What answered (*observed*) | Only illustrated |
| --- | --- | --- |
| “Where is the line with the street?” | Typing `via` in the tree reaches it. Typing never reaches a line in a closed section | The page neither marks it nor scrolls to it |
| “What sits beside it? Don't move me.” | Arrows move focus; selection stays; no command | No preview in the document |
| “This one.” | Enter selects and sends `--select` | The path under *Amend*, properties, rules and Source do not follow |
| “Make it 12.” | The field takes 12. No command | No declaration or page changes. There is no Add or Save button |
| “Take that declaration off.” | The chip sends `--remove`, value `hyphens` | Nobody answers; the chip stays |
| “Someone changed the amount.” | Take theirs writes `131,04 €` in the field, Keep mine leaves `130,72 €`; the notice goes | The document still reads `130,72 €`. Nothing is sent |
| “What did the printer say?” | The log replaces the tree; the selection survives the return | A warning links to nothing. The *new* badge stays |

### What the app would have to do (*reasoned*, except where marked)

| Operation | Document | Selection and focus | Undo and save |
| --- | --- | --- | --- |
| Explore | Listen for focus on a row if it wants a preview (no command is sent, *observed*); search closed sections | Keep focused row, selected node and caret apart | Neither |
| Select | Point *Amend*, properties, rules and Source at the node | Decide whether the caret moves, and follow the caret back | Neither |
| Change | Choose the rule, and the moment a change counts | Keep node and field through the redraw | One undo step per finished change. Show pending, refused, saved; “Synced v12” is fixed text |
| Remove | Find the rule from the list's `id`; the command carries only the property | Move focus: a plain handler that deleted the chip left focus on the body and an empty rule card (*observed*) | Own undo: Cmd Z brought nothing back (*observed*). Decide whether an empty rule goes |
| Conflict | Hold both values until answered | The pressed button vanishes; focus falls to the body (*observed*) | A step for either answer. Keep mine is a write that may be refused |
| Log | Tie each line to a place or resource | Return the person where they were | Neither |

The studio's [amendments pane](/Volumes/dev/Codeberg/BelType/studio-app/src/amendments-pane.js) already answers part of this (*read*, commit `b9006ef`, not run): it asks the page to act, so the page's history holds the change; remove carries rule id and property; Add or Save marks the finished change.

### Distinctions

| Distinction | On the benchmark (*observed*) |
| --- | --- |
| Selected and focused | Kept |
| Written here and inherited | Lost. A clear mark shows weight 700 without saying whence |
| Omitted and empty | Half kept. An emptied, marked field says nothing about what will be written; a cleared mark keeps the value on show |
| Omitted and black | Lost. The colour input reads `#000000`, marked or not |
| Untouched and changed | Lost. Reset is enabled at load on three rows, and sends nothing |
| Changing and declaring | Separate: choosing 400 on an unmarked weight leaves it unmarked |
| Mine and theirs | Until the answer only. After Keep mine, `131,04` is nowhere |
| Style and value | Blurred: *importo*, a document value, sits among *Type* properties with a “declare” mark |

A chip declares `font-weight: 700` while the weight row is unmarked. They may speak of different rules; the page does not say.

## What surprised me

- **The benchmark does not start in WebKit** (*observed*): `Import attribute type "css" is not valid`, no sheet adopted, no element defined. The copy I walked fetches the two sheets instead.
- **Space on a tree row scrolls the studio away** (*observed*), about 730 pixels, to the explanation below. The tree leaves Space to the browser.
- **Take theirs destroys typing** (*observed*). I typed `140,00 €` under the notice; Take theirs replaced it and Cmd Z did not restore it, though Cmd Z had undone typing before. The notice never mentions what was typed.
- **The conflict is hidden from the Values tab** (*observed*), which is empty. The studio's conflict lives in its values pane, where Esc and Enter also answer it (*read*, header of `store-inspector.js`); here they do nothing.
- **A redrawn tree forgets where you were looking** (*observed*): after I moved a node with focus elsewhere, Shift Tab returned to the selected row, not the explored one.
- **WebKit's Tab skipped the property's mark** (*observed*), probably its usual treatment of checkboxes on a Mac (*reasoned*).

## What I could not settle

- Whether a screen reader announces a conflict already present at load, or a new log line. A screen reader on an installed browser would settle it.
- Whether installed Safari loads the benchmark. Opening it there would.
- When a change should count: each letter, leaving the field, or a button. The author's ruling, or running the studio, would settle it.
- What Keep mine does to the other writer. That is the studio's policy, which I did not run.
