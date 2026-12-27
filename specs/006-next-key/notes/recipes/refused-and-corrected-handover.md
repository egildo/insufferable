# Handed over: refused-and-corrected

What the Opus lead of this recipe reported when it finished, copied from the log of the run. The [recipe](../../recipes/refused-and-corrected.md) went through a review afterwards, so where they differ the recipe wins. Paths are from `specs/006-next-key/`.

The recipe is repaired: recipes/refused-and-corrected.md, with its specimen refused-and-corrected.html beside it. I reran the breaker's probe before changing anything, and all its breaks were real. The words outside the code grew from about 1,700 to about 1,980, and the script from some 45 lines to some 60.

**Answer, unchanged.** The deciding fact is who knows that the answer is wrong: the browser from one answer, the page from two, the server from the world. Each gives the reason a different lifetime. The reason stands on its own line under its question, after the hint, and never replaces the hint. Write the whole rule in the hint always. Add the script when several answers can fail, two must agree, or a server can refuse. Keep the browser's bubble.

**Repaired in the script**
- **A late reply.** `refuse(field, words, sent)` now takes the FormData that the server judged. If she has typed another name meanwhile, no reason appears beside it, and the refused name typed again has its reason.
- **Place.** One line of style gives the reason its own line, with the kit and without. A hint inside the label, above the field or shared no longer pulls the reason out of place or into the field's name.
- **Radio buttons.** A text field before them in the `fieldset` no longer silences the refusal. `refuse` accepts any one of the buttons.
- **The server's mark** is now found on a field outside its form, and in a form inserted later.
- **A refused file**, which neither stranger tried, is compared by name and size, so a smaller file of the same name clears the reason.

**Repaired in the words.** The recipe now prints the code for an app that sends by `fetch`, says how to export `refuse`, and says where the server's mark goes for radio buttons. The row about typing 1.5 over 25 and the WCAG sentence about zoom are corrected.

**Where it says it ends.** Two radio groups in one `fieldset`, two fields with one name, and `checkValidity()` called only to know, which writes every reason (`form.matches(':valid')` does not).

**Proof.** probes/recipe-refused-and-corrected-specimen.mjs runs the specimen, the printed script, the printed `fetch` code and the strangers' cases. Everything held in Playwright's Chromium 153, Firefox 155 and WebKit 26.6, and each of the four controls failed where it should. After that run I changed only a condition that skips the last section for one control; I checked its syntax and did not rerun it. A new probe, recipe-refused-and-corrected-back.mjs, covers Back. It exists because my first repair left a stale reason there in Chromium and WebKit; the printed script no longer does.

The breaker's probe reads the live recipe and calls `refuse` without the third argument, so its late-reply case no longer fits. Its note and the builder's describe the version before this repair.

**Still unknown.** What screen readers say, including for a radio group and for a reason written while the focus is already in the field. How long installed browsers keep the bubble. Whether a phone's keyboard covers the reason.

For the author:

- Is the lasting reason a rule of the house, or advice? WCAG does not state it as a duty: its explanation says the browser's own message meets error identification in most combinations, then lists the faults. Recommendation: make it the house's advice for any form where several answers can fail, two must agree or a server can refuse, and let a complete hint suffice in a form of two or three fields.
- Should the browser's bubble stay beside the lasting words? Keeping it repeats the reason at the first field, and in Chromium covers it until she types. Cancelling it means the app must move the focus and see that the reason is heard. Recommendation: keep it until somebody has listened with VoiceOver and NVDA.
- Should the kit ship the script or the look of the words? The script has grown to some sixty lines, and the strangers' trial showed how easily a detail goes wrong, which strengthens the case for one shared copy. Recommendation: still not yet. Publish the recipe, and make it a module once two of your tools copy the script unchanged.
- Can you listen to one refused form in VoiceOver, and have it heard in NVDA? The specimen is ready for it: press Add while it is empty, then return to Name, Crates and the radio buttons. This decides whether the script is a duty or a courtesy, and whether a radio group's reason is heard from the group.

For the elements:

- Demo page (dev/demo.html line 115, and the same markup in examples/app/index.html line 113): `aria-invalid="true"` is written in the HTML, nothing removes it, and the field has no `max`, so 25 corrected to 5 stays red. Evidence: observed for the demo in notes/map/answers-refused-and-corrected.md; the markup of both files was read for the first report.
- Choice (src/components/choice.md, dev/choice.html line 105): the page puts `aria-invalid` on a single radio button, which ARIA 1.2 deprecates on `radio` and supports on `radiogroup`. Show `fieldset role="radiogroup" aria-invalid="true"` instead, one group to a fieldset. Evidence: read in the ARIA 1.2 role tables, by me and again by the breaker.
- Choice, look: a radio group refused by a server and marked on its `radiogroup` gets no red ring, because the kit draws the ring only from the button's own `aria-invalid` or `:user-invalid`. Consider drawing it from the group. Evidence: seen in a Chromium screenshot of the specimen, where the words appear and the buttons stay plain.
- Segmented (src/components/segmented.md): it has no invalid look and the document does not say so. Add a sentence: start with a choice, or use radio buttons. Evidence: the map's row on a group left empty.
- Field (src/components/field.md, Not built): it leaves the message to the app without a method. Link this recipe, and say that the hint should hold the whole rule and that whoever writes `aria-invalid` takes it away. Evidence: the recipe and its probe.
- Field or small text, layout: with the kit's stylesheet a `<small>` after a hint runs on from it on the same line, with no space, and after radio buttons it stands beside the last one. The recipe adds `display: block` itself. Consider whether the kit should give a second `small` under a field its own line. Evidence: observed by the builder in notes/recipes/refused-and-corrected-built.md; the repaired placement is held by the specimen's probe with the kit and without.
- Small text, look: a hint and a reason in `<small>` look the same unless the app colours the reason. `color.danger` on `surface` is already gated at 4.5, so one line in the app is enough today. Evidence: the scout's screenshot of the draft, and the contrast table in field.md.

For its neighbours:

- Did it take: an app that sends by `fetch` must keep the FormData it sent and pass it on: `refuse(field, words, sent)`. If she changed the answer while waiting, no reason appears beside the field, so that recipe's own message that nothing was saved is then the only news. This recipe links there for it. Also, `requestSubmit()` makes no click, so a rule between two answers must run before it (reasoned).
- Any recipe that enables a button or saves a draft by asking whether a form is valid: `checkValidity()` fires `invalid`, and with this script it writes every reason. `form.matches(':valid')` asks without that effect (observed in three engines).
- Any recipe that compares with what the HTML first held after Back: a cloned form, reset, still held the restored value in Playwright's Chromium and WebKit. Parsing the form's `outerHTML` gave the original (observed, probes/recipe-refused-and-corrected-back.mjs). I did not look for the cause.
- Map, map/answers.md, "Who says no, and do the words stay?": it says the Chromium bubble was gone within nine seconds. The later probe found it still there after 30 seconds in headless Chromium 153 (probes/recipe-refused-and-corrected-who-speaks-bubble.mjs, run by the scout).
- Map, same section: it cites WCAG's explanation only for its drawbacks. That page also says the native message meets the criterion in most browser and screen reader combinations, and hedges the drawbacks with "depending on the user agent". "A lasting reason is owed to everybody" should become a recommendation.
- Map, same section: "on that field's next `input`" is right for a constraint. A server's reason should go while the answer differs from the refused one, and return with it. "About thirty lines" is now some sixty, once servers, pairs and radio groups are covered.
- One and a half: its `pattern` field needs its own sentence, since the browser's words do not say what the pattern wants. With this script that is `data-pattern-mismatch` on the field.
- The day: two dates that must follow each other should not be tied by rewriting `min` on every `input`. In Chromium that empties a date being typed (probes/recipe-refused-and-corrected-date.mjs). A fixed `min` is fine. Playwright's WebKit would not take a typed date reliably; how one is typed in installed Safari is unknown, and I removed that line from this recipe because it belongs there.
- Tell me what happened: whether a reason is heard when it is written while the focus is already in that field is unknown here as well.
- All or one part: a required field in a closed panel shuts the form, and the page may say nothing (read in the HTML standard, not tried here).
