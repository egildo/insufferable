# Card: all-or-one-part

A reader's card of [the recipe](../../../006-next-key/recipes/all-or-one-part.md), 1 January 2027. Line numbers are that file's.

**Question.** Should I use tabs, an accordion or just headings? How do I link to content inside a closed details element?

**Answer.** Leave it on the page, or use separate details elements with the id inside the fold after the summary; tabs lose linking, Find, printing and side-by-side reading.

**Advice.** split: a short page and a longer one. Folds with the id inside is a complete, kit-free page; linking into a tab panel is a longer exception with its own script and five limits.

## Samples

| Line | Lines of code | What | The kit | A server | Proved by |
| --- | --- | --- | --- | --- | --- |
| 35 | 43 | Page with a comparison table and three details folds, CSS for scroll margin and print | no | no | recipe-all-or-one-part-lead.mjs takes it from the .md and runs it with and without the kit stylesheet; -break and -break-2 also |
| 87 | 1 | Print exception that keeps a quiz's answers closed | no | no | recipe-all-or-one-part-lead.mjs and -fold-paper.mjs take the CSS from the .md |
| 116 | 27 | Link into a tab panel: tabs markup, print rule and reveal() on currententrychange | works only with it | no | recipe-all-or-one-part-lead.mjs takes it from the .md, path changed to /dist; loads tabs.js and the kit stylesheet |

## Sentences of the study

| Line | Words | Do |
| --- | --- | --- |
| 19 | The same three recipes were arranged five ways on one page. | reword |
| 29 | Separate folds beat the open page on distance only because a closed Italy is short. | move to the evidence |
| 83 | With a longer title, which wrapped at 320 px, 3rem failed and 8rem held. | reword |
| 85 | The kit has this line and the one above, so a page with its stylesheet needs neither. | move to the kit |
| 91 | The plain one lost the passage that was already open in a group sharing a name. | reword |
| 108 | I would leave it: the title is there to press. | reword |
| 110 | After a passage of 1,200 px it left the window every time. After three lines it left when pressed near the top. | move to the evidence |
| 114 | The kit's tabs do not follow the address. | move to the kit |
| 153 | An address has one place after the #. | reword |
| 154 | A strip that remembers its tab undoes this. | reword |
| 155 | An app that cancels --select decides for itself. | move to the kit |
| 158 | Until the tabs' script arrives, every panel shows. | keep |
| 158 | I would use none of these. | reword |
| 160 | The proof (table of probes, lines 160 to 171) | move to the evidence |
| 169 | Probe (the late script) | move to the evidence |
| 173 | A longer title, or the kit's stylesheet, leaves the page of folds intact. | move to the evidence |
| 175 | So I count separate folds as safe for a reader who needs two (reasoned). No study was found that measured it. | reword |
| 180 | On the specimen, search for “paiolo”, which is in a separate fold | move to the evidence |
| 181 | Print the specimen and look for the same words. | move to the evidence |
| 190 | Three things would change my mind. | move to the evidence |
| 190 | would reopen whether the element should follow the address. | drop |

## General facts

| Line | Fact | Standing |
| --- | --- | --- |
| 13 | A link to a target inside a closed details opens it; a link to a target inside a hidden tab panel changes the address and shows nothing. | observed |
| 81 | The link target must be in the folding content: an id on details, summary or a heading in the summary opens nothing, with no error. | read, with a source |
| 83 | A link scrolls its target to the top, cutting off the summary above; give details :target a scroll-margin-block-start taller than the summary. | observed |
| 85 | details::details-content { content-visibility: visible } in print media prints closed folds. | observed |
| 91 | Opening every fold from a script before printing loses the already open passage in a group sharing a name. | observed |
| 93 | The standard forbids nesting details that share a name; a link then opens only the outer one. | read, with a source |
| 105 | On reload, folds the reader opened close; Firefox and WebKit reopen the one named in the address, Chromium may not. | observed |
| 110 | With a shared name, closing the fold above moves the pressed summary up, sometimes out of the window. | observed |
| 148 | hashchange does not fire when the same fragment link is followed twice; navigation's currententrychange does. | observed |
| 158 | blocking="render" on a module script: Chromium had painted nothing after 11 s, WebKit painted after about 5 s, Firefox 155 ignores it. | observed |
| 171 | ::details-content needs Chrome 131, Firefox 143 or Safari 18.4; older browsers print folds closed. | read, with a source |
| 175 | GOV.UK says not to use tabs for comparing or reading in order, and allows an accordion for comparing. | read, with a source |
| 180 | The standard says Find should search closed details and open the one it lands in; not tested. | read, with a source |

## Said elsewhere

- src/components/disclosure.md:52 room above a linked target: agrees
- src/components/disclosure.md:53 closed details print open, with the same quiz rule: agrees
- src/components/tabs.md:14 a link into a hidden panel shows nothing: agrees
- src/components/tabs.md:107 tabs do not follow the address: agrees
- src/components/tabs.md:103 do not write hidden on panels by hand without script: agrees

## Missing for a stranger

- What the five arrangements and the specimen are, or a link a reader can open
- Support for details name and for the Navigation API in one place, and what to do in an older browser
- A tab widget of one's own for the panel case, or what it must expose (role=tabpanel, hidden, click on the tab)
- The quince page's table widths behind '478 px apart' mean nothing without the drawing

## No longer true of the kit

Nothing found.
