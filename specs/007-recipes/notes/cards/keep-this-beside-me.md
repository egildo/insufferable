# Card: keep-this-beside-me

A reader's card of [the recipe](../../../006-next-key/recipes/keep-this-beside-me.md), 1 January 2027. Line numbers are that file's.

**Question.** Should this be a sidebar, a drawer or a modal dialog? How do I show details beside a list without losing focus?

**Answer.** If the person needs the page while using the panel, use an aside that sits beside the list or below it; if they set something and leave, a modal dialog will do.

**Advice.** split: a short page and a longer one. The aside page is a complete kit-free answer; the shell, resizing and narrowing matter belongs in the shell's element page, and much of it is repair history.

## Samples

| Line | Lines of code | What | The kit | A server | Proved by |
| --- | --- | --- | --- | --- | --- |
| 17 | 93 | List with an aside detail panel: focus handling, notes kept per record, filter, responsive CSS | no | no | recipe-keep-this-beside-me-specimen.mjs serves the block from the .md; -break.mjs alters it; as far as the code shows, without the kit stylesheet. The batch links would need pages |
| 129 | 11 | Filter in a modal dialog drawn as a drawer, filtering by :has() | looks only | no | recipe-keep-this-beside-me-specimen.mjs checks every printed line is in the specimen, which loads the kit stylesheet; not run as a block |
| 151 | 66 | App shell: dock, resizable side pane, Close, Narrower and Wider, opening a pane with an invalid field | works only with it | yes | recipe-keep-this-beside-me-specimen.mjs runs the block with the kit stylesheet and toolbar, splitter and shell scripts |
| 232 | 8 | Skip link that does not overwrite the fragment | no | no | recipe-keep-this-beside-me-specimen.mjs puts it into the shell specimen (kit loaded) |
| 271 | 4 | Reopen a hidden panel when a required field in it is refused | no | no | recipe-keep-this-beside-me-specimen.mjs takes the js block from the .md |

## Sentences of the study

| Line | Words | Do |
| --- | --- | --- |
| 10 | a pane of the shell | move to the kit |
| 11 | a modal dialog, which the kit draws as a drawer | reword |
| 118 | Sending belongs to I pressed it. Did it take? | reword |
| 121 | Two lesser answers failed (observed). | keep |
| 123 | the note of batch 3 of 25 is then 46 presses of Tab away (observed). | reword |
| 143 | This needs the kit's stylesheet. | move to the kit |
| 143 | Put me back where I was covers the return to the button, which Safari may need help with. | reword |
| 145 | In the shell (the whole section, lines 145 to 219) | move to the kit |
| 224 | Each press is 58 px, and five go from the narrowest to the widest. | move to the kit |
| 228 | On the shell's own page the document is six presses of Tab away, seven in Firefox. | move to the evidence |
| 230 | where tabularius and practical-pig keep their state (observed on copies of that code) | drop |
| 245 | The kit does this since the third wave of phase 3, as ruled on 27 December. | drop |
| 245 | Below 987 px the shell closed every side pane, so that none covered the document unasked. | move to the kit |
| 245 | The ruling assumed that the person is in the document. | drop |
| 247 | The pane that holds the focus \| Next letters \| Cost (table of four ways) | move to the evidence |
| 254 | The second was built, with one addition. | drop |
| 254 | All of it was observed first on an altered copy of the kit before, fifteen lines longer than its shell.js. | drop |
| 254 | One flaw is left: a pane opened by its button sends change on the half-written word | move to the kit |
| 256 | A separate repair, of one line. In WebKit the shell sometimes stayed narrow after the window had widened | drop |
| 256 | Installed Safari is unknown. | move to the evidence |
| 267 | The BelType studio removes its pane exactly so, and practical-pig keeps each keystroke against its record | drop |
| 278 | The proof (observed table, lines 278 to 292) | move to the evidence |
| 294 | both about the kit before | drop |
| 294 | The shell's three rows hold on the kit, the refusal too, on a page made of the print above. | move to the evidence |
| 297 | All but the first were tried. | move to the evidence |
| 305 | The kit pays fifteen lines. | drop |
| 305 | If that turned out to be the common case, I would keep it open only for a field. | drop |
| 307 | Wider and Narrower stay in the page's markup until a second app writes them. Then they belong to the splitter. | drop |

## General facts

| Line | Fact | Standing |
| --- | --- | --- |
| 116 | Enter in a search field inside a form sends the form, so keep a list filter outside any form. | observed |
| 119 | A sticky header or footer can hide the focused panel heading; allow for it in the sticky panel's top, its max height and scroll-padding-block. | stated bare |
| 121 | A panel stacked below a list can open out of sight; focus its heading only when it cannot be seen. Scrolling alone leaves focus on the row. | observed |
| 125 | dialog.show() moves focus into the dialog, and on close returns it to what had focus at the first opening, not the last press. | read, with a source |
| 79 | Safari does not focus a button that is clicked. | stated bare |
| 222 | WCAG 2.2 AA requires a single-pointer alternative to dragging; keyboard support does not count. | read, with a source |
| 224 | Disabling a resize button at its limit drops focus. | stated bare |
| 230 | An ordinary skip link overwrites the URL fragment, which breaks apps that keep state there. | observed |
| 262 | Hiding a panel keeps its text, caret and scroll; Firefox forgets undo. | observed |
| 265 | The browser asks before closing a tab only after the person has interacted with the page. | read, with a source |
| 269 | A hidden filled field is still sent; a hidden empty required field blocks submission with only a console message. | observed |
| 272 | The invalid event can be caught in the capture phase to reveal the panel holding the field. | observed |

## Said elsewhere

- src/components/shell.md:41 focused pane stays open over the main pane when narrowing, and change on a half-written word: agrees
- src/components/shell.md:42 a required field in a closed pane stops the form silently: agrees
- src/components/splitter.md:19-36 WCAG dragging and the same Narrower/Wider code: agrees
- src/components/drawer.md:20 aside for a panel used with the page, not a drawer opened by show(): agrees
- manual.md:101-102 drawer to change and leave, aside or shell pane beside a list: agrees
- src/components/dialog.md:24 closing keeps what was typed: agrees

## Missing for a stranger

- Support for command and commandfor, used by the drawer sample
- That the drawer sample uses the list and data-js script of the first page
- Pages for /batches/n
- What a shell, a dock and a splitter are
- The pattern for focus and narrow screens without the shell element

## No longer true of the kit

Nothing found.
