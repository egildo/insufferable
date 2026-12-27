# Handed over: one-you-never-stocked

What the Opus lead of this recipe reported when it finished, copied from the log of the run. The [recipe](../../recipes/one-you-never-stocked.md) went through a review afterwards, so where they differ the recipe wins. Paths are from `specs/006-next-key/`.

I reran both strangers' probes and every fault they reported came back. The recipe, its specimen and its two probes are now repaired. Both probes pass in Playwright's Chromium 153, Firefox 155 and WebKit 26.6, and each main repair has a control that fails without it. After the last run of the printed-code probe I edited only prose. The text is about 2,240 words without its code; it was 2,050.

**The rule is unchanged.** The deciding fact is whether a word the list has never heard is an answer. Enter commits, Escape closes what was opened, and leaving commits nobody to anything.

**Repaired after the breaker**
- **Chips lost her words.** The script threw the `textarea` away and made itself the holder of the words. Now the `textarea` stays in the form, hidden, and is the only thing sent; each chip is one of its lines. The words survive a late script, a page sent back by the server, and Back.
  - If she is writing in the `textarea` when the script arrives, the script leaves it alone.
  - The typing field no longer has a `name`. With one, Back returned nothing in WebKit. A half-typed word joins the others when the form is sent.
  - Chromium restores the words only just before `pageshow`, so the chips are drawn again then.
- **Strict list.** It now refuses a disabled grower. The recipe gives the line a form with a reset button needs. I ran it for the strict list; its equivalent for the chips is reasoned.
- **`type="search"`.** The recipe says that Escape empties such a field in Chromium and Firefox, despite the listener.
- **WebKit source.** I read bug 324380. The key code and the failed guard come from a comment of 16 October, not from the report itself, and the recipe now says so.

**Repaired after the builder**
- **Late list.** "Not in our list" covered the button, so a click sent nothing. The words now have a line of their own under the field, with its height reserved. The answer opens the list through an `input` event sent by the script. One click sends "Medlar".
- **Missing words.** The recipe now has different ids for its two lists, a complete form for the late list, a printed hint for the strict one, a plain statement of which files and listener each page needs, where `onCommit` must stand, and "Momo" in the composition test. "1 results" became "Results: 1", and removing a chip is now announced.

**Where the recipe ends**
- An open list lies over what follows it, and a click there takes a suggestion.
- The late list still blinks at every letter.

**The WebKit oddity in the strict form** looks like geometry. The list is as wide as the field, and there it reaches the middle of a button standing beside it; Chromium's field is narrower. Firefox measured like WebKit, yet the builder found its button free, and I did not explain that.

**Still open**
- What installed Safari does on the Enter that ends a composition, and whether that Enter also sends the form.
- How the browser's own suggestion list behaves in installed Chrome and Firefox.
- Back in installed browsers that keep the whole page in memory.
- What a screen reader says of the waiting line and of an added chip, and whether it or an input method minds the `input` event that opens the late list.

Files:
- recipes/one-you-never-stocked.md
- recipes/one-you-never-stocked.html
- probes/recipe-one-you-never-stocked-printed.mjs
- probes/recipe-one-you-never-stocked-specimen.mjs

For the author:

- Should Escape in the combobox stop emptying the field? I recommend yes: it closes the list and nothing more. In a dialog, the shipped second Escape loses the typed word while the plain field beside it keeps its own. With nothing to suggest, the first Escape does it. The Authoring Practices call the clearing optional. The recipe's listener gives this behaviour today (observed in three Playwright engines), so the ruling only decides whether the element does it itself. A tool where people clear such a field with Escape all day would change my mind; tabularius's find field is the one to ask about.
- Does a choice deserve an event of its own? I recommend not yet. The recipe writes down the way tabularius found, `isTrusted`, in a small function called `onCommit`. Three uses now need the distinction: tabularius's find, the manual's tag input, and the search over commands. Only the first is a tool in use. A second real tool should settle it.
- Should Enter on the empty chips field send the form? I recommend no: Enter finishes a word, and the button sends. The `textarea` behind the chips never sends on Enter either, and one Enter too many is easy to press. The price is one Tab before sending. Only a trial with people would show what they expect.

For the elements:

- Combobox, refreshed list. A datalist rewrite drops the active option, so Enter sends the half-typed word. Repair: in the datalist observer only, keep the active option by value and text. If it is gone, the next Enter closes the list and does nothing else. When the person types, let the option go as today. A patched copy held in three engines, with the shipped element as control: probes/recipe-one-you-never-stocked-repair.mjs.
- Combobox, a list that arrives late, new. If the list is shut when the app fills the datalist, it stays shut. The recipe opens it by sending an untrusted `input` event from script (observed; the control without that line stays shut, probes/recipe-one-you-never-stocked-printed.mjs). Proposal, not tried on a patched copy: with `filter="none"`, open the list when options arrive after typing, if the field still has the focus and Escape has not been pressed.
- Combobox, stale options. If the datalist shrinks while the list is closed, the next key other than Down or Up raises an error (`#onKeydown` reads a stale `#shown`). Repair: clear `#shown` when the datalist changes while the list is closed. Observed in three engines: probes/recipe-one-you-never-stocked-repair.mjs.
- Combobox, composition. `#onKeydown` must ignore keys with `isComposing` or `keyCode` 229. WebKit bug 317127 switched the corrected event order off again in June 2026, and a comment of 16 October 2026 on bug 324380 records 229 with `isComposing` false, on one user's Safari. Observed with composition through Chromium's debugging protocol, and with made-up keys in Firefox and WebKit: probes/recipe-one-you-never-stocked-printed.mjs.
- Combobox, Escape. If the author agrees, remove `clear` from `comboboxAction` in src/keys.ts and its handling in the element. Evidence: probes/map-escape-and-words.mjs and the printed-code probe. The document should also say that an `input type="search"` inside the element is emptied by Chromium and Firefox themselves on Escape (probes/recipe-one-you-never-stocked-break.mjs).
- Combobox, `empty`. Its line lies over whatever follows the field. With the submit button directly below, a click after typing one's own word sends nothing, for a fixed list and for a late one (three engines, printed-code probe, and the builder's page). combobox.md calls a missing `empty` a gap; for a free word it should recommend a hint or a status line beside the field instead. My earlier report said the late list still needed `empty`; it does not.
- Combobox, `results`. The document's phrase `{n} results` says '1 results' (observed by the builder). Print `Results: {n}` in the documents, or give the element a way to say one. The recipe uses the first.
- Combobox, announcements. With no matches the status line is emptied, and the `empty` words are in no live region, so 'nothing found' is never announced. This falls short of WCAG 4.1.3 by reasoning; no screen reader was tried. The recipe's late list has its own visible `role="status"`. Evidence: `#announce` in src/components/combobox.ts.
- Combobox, waiting line. A disabled option is counted as a result in Chromium and WebKit. Firefox leaves it out of `datalist.options`, against HTML, and shows 'No matches'. If the element should support a disabled line, it must read the option elements rather than `.options`, and leave them out of the count. Evidence: probes/recipe-one-you-never-stocked-late-waiting.mjs.
- Combobox, removal. Taking the element away restores `list` but leaves `role`, `aria-controls` and `autocomplete="off"` on the field (observed in notes/map/answers-suggestions-in-time.md). `disconnectedCallback` should remove them.
- Chips in a form. This replaces my earlier advice of a hidden input in each item. Keep one `textarea` in the form as the answer and draw the chips from its lines; a script that holds the words itself loses them when it comes late, when the server sends the page back, and on Back (three engines, with control, printed-code probe). The document's remove button also has no `type`, so it is dead inside a form, and the document should say where the focus goes after a removal: the next cross, the previous one, then the field.
- Manual, tag input. 'The combobox's `change` adds a chip' is wrong. A half-typed word followed by a click on the submit button makes a chip, moves the button by 47 px and sends nothing, in three engines (probes/recipe-one-you-never-stocked-specimen.mjs, the control). Replace it with `onCommit`, say to take the value and then empty the field, and keep the `textarea` as the answer.

For its neighbours:

- what-else, a fault still in its search over commands. Its listener takes any `change`, so typing 'Print' in full and pressing Tab closes the dialog and runs Print, in three engines (last case of probes/recipe-one-you-never-stocked-printed.mjs, run on recipes/what-else.html). The smallest repair is `if (event.isTrusted) return`, plus an Enter listener if a command typed in full should run; `onCommit` in this recipe does both.
- Any recipe that builds fields by script and relies on Back. WebKit did not restore the `textarea` once the script had added a second named field to the form; without the name it did (observed). That WebKit matches a form by its first named fields is reasoned. Chromium restores values only just before `pageshow`, after the module and the `load` event (observed), so a script that reads a restored value must read it again there.
- Any recipe that judges or draws from a field's value. A reset button changes the value without an `input`, so the judgement must run again after `reset` (observed here on the strict list). This may touch refused-and-corrected.
- Map, answers.md, 'Wait, it is still looking'. The row proposes a disabled option as the waiting line. That fails in Firefox and is miscounted elsewhere. The working way is in this recipe, under 'When the list comes late'.
- Map, answers.md, 'It must be one of yours'. The row says to use the combobox with `setCustomValidity` when the page cannot hold the list. If the page cannot hold the list, it cannot judge the word either, so the server must refuse. The recipe's lines suit a list the page does hold, for people who know the middle of a name, and a bare `datalist` is enough.
- Map, answers.md, the refreshed list. 'Keep the active option by its value' should apply only when the app rewrites the list, not when the person types.
- Tabularius uses the disabled option for 'Reading the record…' and for its 'first N of M' line (read, src/inspect/app.js, runFind). By the same finding, neither should show in Firefox (reasoned; not run in tabularius).
- place-answer-or-view. The search for a file is a place: a `get` form and links, with an address, Back and a new tab. I kept it as one section here and do not propose a separate recipe for the departure.
- probes/recipe-one-you-never-stocked-break.mjs reads its code from the recipe and was written against the version before this repair. Its chips cases expect one hidden input for each word, so they should no longer pass as written (reasoned; I did not rerun it on the repaired recipe). I do not own it and left it alone; the faults it found are now cases, with controls, in the printed-code probe, except `type="search"`, which only it covers.
- probes/links.mjs now reports two broken links, both in orchestration.md, to decisions.md and tasks.md, which phase 2 will write. The link from this recipe to refused-and-corrected.md works.
