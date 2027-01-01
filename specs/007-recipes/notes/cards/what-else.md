# Card: what-else

A reader's card of [the recipe](../../../006-next-key/recipes/what-else.md), 1 January 2027. Line numbers are that file's.

**Question.** Should a button that hides more options be a menu, a popover of links or a details element?

**Answer.** It depends on what is hidden: places are a list of links in a popover or details, reading is details, and only commands on a thing make a menu with arrow keys and one Tab stop.

**Advice.** split: a short page and a longer one. The decision table and near misses are a complete short page; the row menus, the pointer menu and the command search are three longer pieces, mostly bound to the kit.

## Samples

| Line | Lines of code | What | The kit | A server | Proved by |
| --- | --- | --- | --- | --- | --- |
| 22 | 22 | Links in a popover, a passage in details, and a script that closes the popover and returns focus in WebKit | no | no | recipe-what-else-lead.mjs: reads all four html blocks from the .md and rewrites only the /node_modules/insufferable/ prefix. This block runs joined to the others, so the kit's menu and combobox scripts are on the page; I found no run of it alone. It sets css:false, but the blocks link the stylesheet themselves. recipe-what-else-break.mjs reads the same. Not rerun by me. |
| 55 | 97 | A table with one action menu per row, a split button, a delete confirmation and the P shortcut | works only with it | no | recipe-what-else-lead.mjs (same extraction; loads the kit's stylesheet and menu.js); also -break.mjs and -break-2.mjs |
| 196 | 44 | The row's own menu opened at the pointer on contextmenu and Shift+F10 | works only with it | no | recipe-what-else-lead.mjs (loads the kit). It queries insufferable-menu. |
| 249 | 32 | A search over commands in a dialog, with onCommit | works only with it | no | recipe-what-else-lead.mjs, including a control for the isTrusted line (loads the kit's combobox.js) |

## Sentences of the study

| Line | Words | Do |
| --- | --- | --- |
| 15 | In the kit's menu, though, the arrows do nothing on links, and Chromium's tree no longer gives their addresses (observed). | reword |
| 20 | Links and passages need no kit. | reword |
| 49 | The commands need the kit's stylesheet and its menu. | move to the kit |
| 157 | The kit's items wrap only when the window is narrower than the item. | move to the kit |
| 157 | the reason in its <small> takes the second grey, 5.05 to 1 in light and 5.34 in dark | move to the kit |
| 159 | For 200 rows of four items it costs 1,800 elements instead of 805, and a few milliseconds. | move to the evidence |
| 163 | The menu's module writes role="menu", role="menuitem" and tabindex="-1" on the items | move to the kit |
| 167 | A popover of ordinary buttons, with no menu role, is also the lesser answer for a page without the kit. | reword |
| 184 | The kit's arrows reach an aria-disabled item and pass over a disabled one. | reword |
| 186 | In a table with the grid attribute, Down belongs to the table. | move to the kit |
| 243 | Practical-pig waits for pointerup and the right button instead. On a simulated long press that road opened nothing | move to the evidence |
| 245 | Where the row itself takes the focus, as in practical-pig's tree, the source is the row | reword |
| 288 | The result must be told somewhere that stays, because the menu has gone. | keep |
| 290 | Two changes break it: an id used twice, and a div around the items | move to the kit |
| 294 | The specimen holds all of this on one page, with a disabled item in Ada's menu for comparison. | move to the evidence |
| 294 | The trial and its follow-up are about the kit before phase 3. | drop |
| 301 | The kit does it, and no line here | drop |
| 309 | The pointer page writes down every event. | move to the evidence |
| 311 | The kit does not tell the browser that the button opens a menu | move to the kit |
| 317 | The app pays with one question in its click listener, event.defaultPrevented | reword |
| 319 | Two things would change my mind. | move to the evidence |

## General facts

| Line | Fact | Standing |
| --- | --- | --- |
| 9 | A menu promises one Tab stop, arrow keys and closing on choice; a list of links in a popover or details promises only Tab. | read, with a source |
| 16 | Safari on iPhone never sends contextmenu, so a menu offered only there cannot be reached. | read, with a source |
| 35 | WebKit does not focus a pressed button; calling event.source.focus() in the popover's beforetoggle gives Escape somewhere to return. | observed |
| 51 | Inside a form, a button with commandfor and no type does nothing. | observed |
| 159 | When several buttons open one popover, Chromium's accessibility tree reports every one of them as expanded. | observed |
| 165 | The visible label should come first in an accessible name so that speech users can say it (WCAG label in name). | read, with a source |
| 184 | The Authoring Practices keep unavailable menu items focusable but not activatable. | read, with a source |
| 194 | A single-character shortcut must be able to be turned off, remapped, or work only on the focused component (WCAG 2.1.4, level A). | read, with a source |
| 243 | Browsers differ on whether contextmenu fires before or after the button is released, and a popover opened during the press is closed by the release. | read, with a source |
| 284 | A field fires change also when the person merely leaves it, so running a command on change runs it by accident. | observed |
| 288 | beforetoggle can be cancelled to refuse an opening, and both toggle events carry the opening button as source. | stated bare |

## Said elsewhere

- manual.md:98 a list of actions is insufferable-menu popover: agrees
- src/components/menu.md:15 things to do, not places to go: agrees
- src/components/menu.md:16-18 direct children only, one menu per row, type=button: agrees
- src/components/menu.md:54-59 aria-disabled items and event.defaultPrevented: agrees
- src/components/menu.md:80 Down on a button in a grid: agrees only for a button alone in its cell
- src/components/menu.md:114 a menu at the pointer is not built: agrees, the recipe's script is the app's own
- src/components/popover.md:16 type=button in a form: agrees
- src/components/button.md:10 type=button: agrees
- src/components/combobox.md:19 change is also sent when the field is merely left: agrees

## Missing for a stranger

- A menu for a page without the kit (role=menu, arrow keys, closing), or a statement that the page does not give one
- That popover, commandfor and command need recent browsers, with versions
- Where dist/ and the component scripts come from; the package name and version
- The CSS a stranger needs for popover position and the unavailable item
- That no screen reader has been listened to, said in the page's own words

## No longer true of the kit

- what-else.md:186 says that in a table with grid, Down belongs to the table and opens no menu; menu.md:80 says this holds for a button alone in its cell, and that in a cell with a second control the button keeps its keys and Down opens the menu.
