# Tree: Space, and the keys that are not its own

## The answer

Take rule B: a Space that follows a letter within the half second continues the search; any other Space chooses. An arrow, Home or End ends the search. The tree is **not** right except for Space.

**observed** in Playwright's Chromium, Firefox and WebKit, which agreed ([probe](../../probes/element-tree.mjs)). The page moved 0 px under each rule, 680 or more today.

| Keys, starting on Fruit | A: always chooses | B: within the search | C: only if a name fits | Native `<select size="8">` |
| --- | --- | --- | --- | --- |
| "quince p" | **chooses Quince jelly** | reaches paste | reaches paste | reaches paste |
| "q", Space at once | chooses jelly | nothing (missed) | chooses jelly | stays on jelly |
| "quince", Space (jelly and paste) | chooses jelly | nothing | nothing | stays on jelly |
| "q", Space (one word, Quince) | chooses | nothing | chooses | stays on Quince |
| typo, "quinse p" | **chooses jelly** | nothing | **chooses jelly** | stays on jelly |
| hidden name, "jam j" (closed branch) | **chooses Fruit** | nothing | **chooses Fruit** | not run |
| "quince", 0.7 s, " p" | **chooses jelly** | **chooses jelly** | **chooses jelly** | stays on jelly (1.5 s pause) |
| "q", Down, Space at once | chooses paste | nothing; repaired: chooses paste | chooses paste | on paste |
| Space alone | chooses Fruit | chooses Fruit | chooses Fruit | Firefox selects Fruit; the others nothing |

C acts on a typo or a hidden name. B only fails by doing nothing, except for the slow typist. The native listbox behaves like B and never scrolls.

## What I saw

- **read** The [pattern](https://www.w3.org/WAI/ARIA/apg/patterns/treeview/#keyboardinteraction) gives single-select trees Enter. It names Space only under multi-select, to toggle.
- **read** The [example](https://www.w3.org/WAI/ARIA/apg/patterns/treeview/examples/treeview-1a/) treats Space as Enter; its search takes one character, so no conflict arises.
- **observed** Today Down on the last row, Up on the first, Right on an end node and Left on a root scroll the pane (Chromium, Firefox; in WebKit the runs differed). Cancelling the default for arrows, Home and End stops all of it; a mid-list arrow scrolls nothing either way.
- **observed** Alt or Command with Left closes the branch today and cancels the default. Returned to the browser, Command+Left went Back in WebKit. **reasoned** So Back by key is lost today. The shared rule is enough.
- **observed** Keys aimed at a control in a row are ignored, but the *click* it fires is not. Today Space on a row's checkbox ticks it, moves focus to the row and **chooses the row**; on a parent row it **closes the branch** (a keyboard click has no position, so it reads as the chevron). A mouse click also chooses. Rule B changes none of this. Ignoring clicks from controls leaves focus there and sends nothing. Enter on the row leaves the box alone.
- **observed** Held, six keydowns: Enter sends six `--select` today; Space sends six under A. A native button: six for Enter, one for Space.
- **observed** A key cancelled in capture is acted on today.
- **observed** Tabularius's arrow listener hears the same under the repair. practical-pig's letter stopper counts Space as a letter, so in `#lines` and its sister trees (not `#files`) **no rule reaches the tree**. That is the app's line to change.

## The change

`case ' ':` beside Enter in `treeAction`, with its test. In `#onKeydown`: return early for a cancelled or modified key; send a Space inside the search to `typeAhead`; cancel the default for arrows, Home and End and clear the typed string; no `select` on `repeat`. In `#onClick`: ignore controls.

## What surprised me

Ending a search by zeroing its time failed in a page younger than half a second; clear the string.

## What I could not settle

- Half a second or longer: longer saves the slow typist and swallows more deliberate Spaces.
- Shift+arrows stay the tree's here; Shift+Space chooses. Nothing decides either.
- Screen readers, installed browsers: unknown.
