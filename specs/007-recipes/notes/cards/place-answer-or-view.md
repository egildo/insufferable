# Card: place-answer-or-view

A reader's card of [the recipe](../../../006-next-key/recipes/place-answer-or-view.md), 1 January 2027. Line numbers are that file's.

**Question.** Should this be a link, a radio button or a tab? How do I choose between pages, form fields and tabs?

**Answer.** If a fresh visitor to the address must see it, make it a page and a link; if the server must be told, a form field; otherwise show it on the page, and use tabs only when the passages get in each other's way.

**Advice.** split: a short page and a longer one. The three-question table and the plain page stand alone; tabs with an address, pagination, the phone menu, Back and script-swapped pages are separate matters that bury it.

## Samples

| Line | Lines of code | What | The kit | A server | Proved by |
| --- | --- | --- | --- | --- | --- |
| 35 | 43 | Whole page: nav with aria-current, search form with no method, two headed lists, export form with radio buttons | no | yes | recipe-place-answer-or-view-lead.mjs ('the plain page') takes the block from the .md and answers /pantry and /export by route, with no kit stylesheet; -break.mjs also takes it from the .md |
| 91 | 22 | insufferable-tabs over two sections | works only with it | no | recipe-place-answer-or-view-lead.mjs ('tabs that remember') puts the block into the first page; loads the kit stylesheet and tabs.js; -break.mjs too |
| 120 | 14 | Script that keeps the selected tab in the address with location.replace | works only with it | no | recipe-place-answer-or-view-lead.mjs, as printed, with controls (location.hash; no script); loads the kit |
| 154 | 12 | List or Grid: radio buttons and :has() redraw one list | looks only | no | recipe-place-answer-or-view-lead.mjs runs the printed block, with the kit stylesheet |
| 173 | 1 | CSS that removes the underline from one named nav | no | no | recipe-place-answer-or-view-lead.mjs, with the kit stylesheet |
| 179 | 6 | Breadcrumb trail whose last link has the page's own address | looks only | yes | recipe-place-answer-or-view-lead.mjs, with the kit stylesheet |
| 190 | 9 | Pagination with an unreachable previous link (no href, role=link) and icon elements | works only with it | yes | recipe-place-answer-or-view-lead.mjs, with the kit stylesheet and icon.js; -break.mjs right to left |
| 208 | 13 | Site menu that is a popover on narrow screens and a plain list on wide ones | no | yes | recipe-place-answer-or-view-lead.mjs runs the printed block, in a page that also loads the kit stylesheet |

## Sentences of the study

| Line | Words | Do |
| --- | --- | --- |
| 22 | All observed, with the kit's tabs. | move to the evidence |
| 26 | With tabs there were two copies of the list, and a jar ticked in List was not ticked in Grid. | reword |
| 33 | This page needs no kit. | reword |
| 87 | With the kit: tabs, and an address that remembers | move to the kit |
| 89 | The paths are yours to set. | move to the kit |
| 116 | The kit writes the roles, names each panel after its tab and hides the panel that is not in front. | move to the kit |
| 137 | Without that question they opened the refused tab (observed). | move to the evidence |
| 148 | The kit has no drawing of those as tabs. | move to the kit |
| 150 | The script that follows a link into a panel does not go with this one | reword |
| 171 | The kit draws the current link, in the text colour, heavier, on a thicker line | move to the kit |
| 171 | Take out the broad rule of the first page, which beats the kit's own and repaints the page numbers. | move to the kit |
| 177 | The published example has href="#", which jumps to the top and changes the address. | drop |
| 188 | The published pagination marks its previous link as disabled and leaves the href. | drop |
| 202 | I would keep this item in a row of numbers and leave it out everywhere else. | reword |
| 202 | Without it, “1” stood 42 px nearer the start | reword |
| 204 | since the kit's icons do not turn. | move to the kit |
| 224 | The rule in the essay leaves a narrow, centred, bordered box in a wide window. | reword |
| 224 | Links within the same page need one more line, to close it. | reword |
| 228 | The map counted one loss, the keyboard sent to the top. | drop |
| 228 | That came from the test: Playwright switches off the store in which browsers keep the last page alive. | move to the evidence |
| 228 | In the shared browser tests Chrome and Safari keep a text field's focus. Firefox 162 fails | reword |
| 234 | The rest took 33 lines. | move to the evidence |
| 245 | I prefer the heading, which needs neither. | reword |
| 247 | I would not do this for speed. | reword |
| 249 | The proof (table of probes, lines 249 to 260) | move to the evidence |
| 262 | Another panel, or a longer name, leaves this recipe intact. | move to the evidence |
| 266 | The same journey in Firefox needs a hand as well: the probe saw the focus return and could not press Tab. | move to the evidence |
| 272 | Make it a page whenever somebody might want to send it. | keep |
| 274 | The app pays about a dozen lines, and the memory ends at the next search. | reword |
| 276 | Three things would change my mind. | move to the evidence |

## General facts

| Line | Fact | Standing |
| --- | --- | --- |
| 15 | A link can open in a new tab; a radio button and a tab cannot. | observed |
| 17 | After reload Firefox keeps an unsent radio choice; Chromium and WebKit drop it. | observed |
| 26 | Tabs need two passages; one passage drawn two ways should be radio buttons over one list, or state is duplicated. | observed |
| 29 | :target shows where a link sent someone and stays true after they scroll away, so it is not a 'you are here' mark. | reasoned |
| 81 | A form without a method puts its answer in the address, so a search result can be sent, reloaded and returned to; write the words back, the result count and a title. | stated bare |
| 83 | aria-current="page" goes on a link that keeps its href; in a series of steps use step; ARIA advises one mark per set, so a page may have several. | read, with a source |
| 83 | Without CSS of your own, a browser draws no difference for aria-current. | stated bare |
| 85 | Two nav landmarks need two names, without the word 'navigation' in them. | read, with a source |
| 116 | A tab button in a form without type="button", pressed before its script arrives, sends the form. | stated bare |
| 137 | location.replace with a fragment adds no history step; assigning location.hash adds one per change, and Back can then leave focus on an unselected tab. | observed |
| 188 | aria-disabled on a link with an href does not stop click, Enter or modified click. | observed |
| 188 | ARIA in HTML advises removing the href of a disabled link. | read, with a source |
| 202 | An a without href is not a link and may not be named, so a disabled one kept for its name needs role="link"; the keyboard skips it. | stated bare |
| 204 | A query-only href replaces the whole query string, so pagination under a search must repeat the search terms. | stated bare |
| 224 | Forcing a popover to display:block on wide screens leaves it a centred, bordered box; apply all: unset only to :not(:popover-open). | observed |
| 228 | With the back/forward cache on, Chromium and Firefox return focus to the link that was followed. | observed |
| 230 | A page sent with Cache-Control: no-store came back with focus at the top; an unload listener can also stop a page being kept. | observed |
| 234 | A script that swaps pages with navigation.intercept() gets address, Back/Forward and scroll; it still owes title, current mark, focus, ordering of quick clicks and failure handling. | reasoned |
| 245 | One study of five sessions found a heading focus target best for screen reader users, and recommended a small skip link and a live region for everybody. | read, with a source |

## Said elsewhere

- src/components/tabs.md:14 a panel is for a view nobody links to, searches or prints: agrees
- src/components/tabs.md:103 without script every panel shows and an untyped tab sends the form: agrees
- src/components/tabs.md:107 an address for tabs is not built: agrees
- src/components/pagination.md:18-19 no href plus role=link, and keep the query: agrees in the markup, contradicts line 188's 'published pagination leaves the href'
- src/components/breadcrumb.md:10,15 last item links to its own address or is a span: agrees in the advice, contradicts line 177's 'href="#"'
- src/components/link.md:18-21,39 aria-current and the current-link look: agrees
- src/components/segmented.md:3 a native radio group drawn as a bar: agrees
- manual.md:42 current is aria-current: agrees
- docs/essays/the-page-that-is-already-finished.md:119 still prints the display:block; position:static rule that line 224 says fails

## Missing for a stranger

- What a server must answer for /pantry, /recipes and /export
- Dates and versions behind 'observed'; the sentence naming the engines is only at line 260
- Browser support for popovertarget, :has(), navigation.intercept() and all: unset in this use
- A version of the tabs and the address script without the kit, or a statement of what a tab widget must do (roles, keys, a cancellable selection event)
- What the essay, the map and 'the probe' are
- A plain drawing of the current page for those without the kit

## No longer true of the kit

- Line 177 'The published example has href="#"': src/components/breadcrumb.md:10 now has href="/notebook/recipes/quince-paste".
- Line 188 'The published pagination marks its previous link as disabled and leaves the href': src/components/pagination.md:8 and :18 now remove the href and add role="link".
