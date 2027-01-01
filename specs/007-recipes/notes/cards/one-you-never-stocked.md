# Card: one-you-never-stocked

A reader's card of [the recipe](../../../006-next-key/recipes/one-you-never-stocked.md), 1 January 2027. Line numbers are that file's.

**Question.** HTML text input with suggestions that also accepts a value not in the list: datalist or custom combobox, and what should Enter, Escape and leaving do?

**Answer.** Use a free input with a datalist (or a combobox drawn over that same markup) when an unlisted word is an answer, a select when it is not, and let Enter commit, Escape close and leaving commit nothing.

**Advice.** split: a short page and a longer one. The decision table and the datalist page answer the search on their own; the late list, chips, strict list and search-with-links are four further jobs in 280 lines.

## Samples

| Line | Lines of code | What | The kit | A server | Proved by |
| --- | --- | --- | --- | --- | --- |
| 22 | 7 | free input with datalist in a POST form | no | yes | probes/recipe-one-you-never-stocked-printed.mjs, block read from the .md; blank() adds the kit's stylesheet, no script (so never tried bare) |
| 38 | 13 | the same field inside the kit's combobox, with a hint | works only with it | yes | recipe-one-you-never-stocked-printed.mjs; loads stylesheet and combobox.js |
| 64 | 37 | suggestions fetched at each letter; stale answers dropped | works only with it | yes | recipe-one-you-never-stocked-printed.mjs, with a stubbed search(); head with kit CSS and script is borrowed from the line 38 block |
| 114 | 76 | several words: textarea, replaced by chips over a combobox | works only with it | yes | recipe-one-you-never-stocked-printed.mjs; loads kit CSS and script |
| 205 | 16 | strict list with setCustomValidity | no | yes | recipe-one-you-never-stocked-printed.mjs; no kit script, kit stylesheet on |
| 228 | 9 | search form whose results are links | no | yes | none found: recipe-one-you-never-stocked-find.mjs runs its own recipe-one-you-never-stocked-find.html (with the kit) |

## Sentences of the study

| Line | Words | Do |
| --- | --- | --- |
| 11 | In the kit, puts it in the field and sends nothing. In the browser's own list, not tried | reword |
| 19 | This page needs no kit and no script. | reword |
| 31 | In WebKit “pe” does not find “Pèsca” (observed). | reword |
| 35 | The kit's combobox goes round the same field. | move to the kit |
| 53 | she writes her own word, clicks, and sends nothing (observed) | reword |
| 55 | Chromium and Firefox empty such a field themselves (observed) | reword |
| 59 | her click on the button can take a suggestion (observed) | reword |
| 61 | The page also needs the kit's two files. | move to the kit |
| 103 | takes a suggestion instead (observed) | reword |
| 105 | it is drawn in the same list, over the same button (observed) | reword |
| 111 | let a script hide the textarea ... on a page with the kit's two files. | move to the kit |
| 192 | Swap it for chips that hold the words themselves, and all three lose them (observed). | reword |
| 193 | With a name, Back returns nothing in WebKit (observed). | reword |
| 194 | The manual says so too. | drop |
| 195 | send nothing, and say nothing, since the textarea is hidden (observed) | reword |
| 198 | The combobox's page says so, and tabularius depends on it. | drop |
| 204 | keep the free field and add these lines, on the bare datalist or the kit's. | reword |
| 239 | In the combobox, Command with a click opened the file in the same tab | move to the kit |
| 241 | So the combobox serves as a second road, in a tool where those places already have links | reword |
| 241 | Tabularius is one: its tree is the first road. | drop |
| 243 | a command typed in full runs when she only tabs away (observed) | reword |
| 247 | The element takes list off the field ... the app must remove role, aria-controls | move to the kit |
| 255 | The specimen shows the word, the late list, the dialog, the chips and the strict list | move to the evidence |
| 255 | The search with links has its own probe. | move to the evidence |
| 255 | One probe runs the code printed here, read from this file | move to the evidence |
| 257 | Do this \| Expect \| With the line taken out (table, lines 257-270) | move to the evidence |
| 272 | Unknown. What installed Safari reports on the Enter that ends a composition | reword |
| 272 | Someone with a Japanese keyboard, writing down keyCode and isComposing, would settle it. | move to the evidence |
| 272 | How the browser's own list behaves ... since no test here could drive it. | move to the evidence |
| 272 | What a screen reader says of “Still looking” at every letter, and of a chip added. | reword |
| 272 | Whether an input method or a screen reader minds the input that opens the late list. | move to the evidence |
| 276 | the kit's combobox when accents, the count or a list from a server matter | move to the kit |
| 278 | The writer of the page pays with the lines printed here. | drop |
| 280 | Four things would change my mind. | drop |
| 280 | clear such a field all day with Escape would argue for giving that key back | move to the evidence |
| 280 | A second tool that must tell a choice from a leaving would argue for an event | move to the kit |
| 280 | People who press Enter on the empty chips field and wait for the batch | move to the evidence |
| 280 | if a browser lets a suggestion be a link, the combobox could be the first road | drop |

## General facts

| Line | Fact | Standing |
| --- | --- | --- |
| 15 | Design rule for suggestion fields: Enter commits, Escape closes only what was opened, leaving the field commits nothing. | reasoned |
| 31 | WebKit's native datalist matching is accent-sensitive: 'pe' does not offer 'Pèsca'. | observed |
| 55 | Chromium and Firefox empty a type=search field on Escape. | observed |
| 55 | An Enter that ends an input-method composition must not be taken as a choice (check isComposing or keyCode 229); the browser may still submit the form with it. | stated bare |
| 59 | A suggestion popup left open from an earlier query lies over following controls, so a click meant for the submit button takes a suggestion. | observed |
| 61 | For asynchronous suggestions, clear the list at each keystroke, accept only the answer to the latest request, and cancel the wait on Enter or Escape. | observed |
| 105 | A status line that keeps its height when blank stops the button moving under the pointer. | reasoned |
| 192 | Enhancing a textarea into chips while keeping the textarea as the submitted value preserves words through a late script, a server-returned page and Back. | observed |
| 193 | In WebKit, giving the extra entry field a name meant Back restored nothing of the chips' textarea. | observed |
| 195 | A required field that is hidden blocks submission with no message. | observed |
| 194 | Turning a half-typed word into a chip on change moves the submit button from under the click, and nothing is sent. | observed |
| 223 | Resetting a form sends no input event, so a setCustomValidity message outlives the reset unless re-judged after it (setTimeout). | observed |
| 241 | WCAG 3.2.2 On Input (level A): changing a setting must not change context without prior warning. | read, with a source |
| 249 | After a script-chosen word stays in the field, Chromium and Firefox send change again on leaving, so a save-on-change must tolerate duplicates. | stated bare |
| 251 | A display value set on an element defeats the hidden attribute. | reasoned |

## Said elsewhere

- src/components/combobox.md:13 select for a fixed list: agrees
- src/components/combobox.md:14-19 datalist without script, roles, keyboard, filtering, change with isTrusted false: agrees in substance; omits aria-haspopup as the recipe does
- src/components/combobox.md:18 an app that empties the list and fills it later sets `empty`: differs from the recipe (lines 61-105), which leaves empty unset and reopens with a synthetic input event because empty covers the button
- src/components/combobox.md:20 empty line lies over what follows, prefer a hint: agrees
- manual.md:88 combobox for a value the person may write, select otherwise: agrees
- manual.md:80 change on leaving and a possible second change: agrees
- manual.md:119 tag input, leaving adds no chip, cancel Enter: agrees; the manual listens on the document, the recipe on the form or dialog
- specs.md:504 one-line description: agrees

## Missing for a stranger

- What onCommit needs of a combobox that is not the kit's: isTrusted false on change is this element's behaviour, not a native datalist's
- A line saying what the native datalist alone does on choosing a suggestion
- The label and hint rules without the in-project words 'the kit's two files'
- The search(text) contract is only a comment; no server example
- The .chips class and combobox have no styling or behaviour outside the kit
- Any screen reader result

## No longer true of the kit

- Recipe line 247 lists role, aria-expanded, aria-controls and aria-activedescendant as written, and says the app must remove role, aria-controls and autocomplete=off; src/components/combobox.ts (#setup) also writes aria-autocomplete and aria-haspopup, which stay too (aria-expanded also stays, as false). combobox.md:14-15 also omits aria-haspopup.
