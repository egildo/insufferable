# Tree: its rows

## The answer

No. A hidden row stops the arrows and can leave the tree unreachable by Tab, and a row added ahead of others makes another row answer to the wrong name. Fold, removal and several marks behave; a two-character CSS addition takes the chevron out of parent rows' names.

## What I saw

All **observed** with [the probe](../../probes/element-tree-rows.mjs) on the built 0.5.5, in Playwright's Chromium 153, Firefox 155 and WebKit 26.6, unless marked. Names are Chromium's own tree; in Firefox and WebKit they are Playwright's reckoning.

| Case | Today | With the repair on a served copy |
| --- | --- | --- |
| Arrow down toward a hidden row | focus stays; the hidden row takes the only tab stop; the next arrow fails too | passes it |
| Then Tab back into the tree | skips it | enters |
| Focused row hidden | focus to nothing, Tab skips the tree | `hidden`: Tab enters. CSS: still skips |
| Selected row hidden, focus elsewhere | Tab skips the tree | `hidden`: enters. CSS: still skips |
| End onto a hidden last row | nothing | last drawn row |
| Typing a hidden row's letter | hidden row takes the tab stop | nothing |

- Control, the same filter by drawing again: focus falls to nothing, Tab enters, arrows work.
- The repair is three edits: watch `hidden` too; `#visible` leaves out a row under `[hidden]` inside the tree; a key also skips rows that fail `checkVisibility()`. A whole pane hidden and shown again keeps its stop.
- **Read:** neither tool hides tree rows; both draw them again or only mark them.
- **Fold from outside** (`aria-expanded="false"` above the focused row): focus goes to nothing, arrows do nothing, the stop goes to the first row (a selected row inside the branch is passed over), Tab enters. A click on the chevron instead puts focus and stop on the folded parent.
- **Removal** of the focused row, its parent, or the row with the stop: the stop moves to the first row and Tab enters.

| Ids | Today | With a number never reused |
| --- | --- | --- |
| Insert first or in the middle | duplicate ids, rows misnamed | right |
| Fill an opened folder that has a row after it | that row is named "inside", after the new child | right |
| Move, replace the whole list, two trees | right | right |
| Clone a row | duplicate | still duplicate |

- The folder case is practical-pig's Files pane (**read**: `listFiles`, on 0.5.1 with the same line; reproduced on equivalent markup, not in the app). The repair is `${index}` to `${++count}`.
- **Without `aria-labelledby`,** parent names are the same in all three: the children's words do not join. In Chromium this refutes `decisions.md`, "What the build found". For Firefox and WebKit it is only Playwright's reckoning.
- `tabs.ts` numbers its tabs by position too (**read**). One line each; a shared helper is not worth it.
- **The mark:** `content: '\ea61' / ''` takes the character out of the name, open and closed, both directions. The screenshot is identical, the chevron still clicks, end rows are unchanged.
- **Several marks:** kept through a sync and a new row; the stop is the first marked; `aria-multiselectable="true"` stays and Chromium reports it. An uncancelled Enter leaves one mark, a cancelled one leaves all.
- **Read:** the [APG](https://www.w3.org/WAI/ARIA/apg/patterns/treeview/) says a tree that selects several has `aria-multiselectable="true"`, and without it no more than one node is selected. [ARIA 1.2](https://www.w3.org/TR/wai-aria-1.2/#aria-multiselectable) says authors should then mark the others `false`, which the tree does. practical-pig marks several in `#things` and never writes the attribute.
- **Long list:** arrow to next frame took at most 16 ms at 200, 1,000 and 3,000 rows, flat or nested. Leave it. The key handler is quadratic on a flat list, so around 10,000 rows might be felt (**reasoned**, not measured).

## What surprised me

- The brief's "tree is right" case does not hold: plain `hidden` blocks both arrows and Tab, though no tool does it yet.
- `checkVisibility()` cannot serve for the tab stop: a tree in a closed pane would have no drawn row (**reasoned**). So the repair uses `[hidden]` there, and a class that hides rows stays the page's fault.

## What I would do

Make the three repairs (ids, mark, `hidden`). Add to `tree.md`: filter with `hidden`, not a class; whoever hides, folds or removes the focused row moves focus; a tree that marks several writes `aria-multiselectable="true"` and cancels `--select`. Keep `aria-labelledby`. If no tool will ever filter by hiding, a sentence ("filter by drawing again") could replace the third repair.

## What I could not settle

- What a screen reader says, and Firefox's and Safari's own names without `aria-labelledby`: a session in each would settle it.
- A cloned row's duplicate id. Neither tool clones.
