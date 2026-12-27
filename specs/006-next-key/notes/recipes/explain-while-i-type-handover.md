# Handed over: explain-while-i-type

What the Opus lead of this recipe reported when it finished, copied from the log of the run. The [recipe](../../recipes/explain-while-i-type.md) went through a review afterwards, so where they differ the recipe wins. Paths are from `specs/006-next-key/`.

The recipe is repaired: recipes/explain-while-i-type.md. Its answer has not changed. Words she cannot go on without stay on the page, in a sentence named by aria-describedby. Instructions to follow while typing go in details. A popover is only for a short definition, and a tooltip only repeats a button's name.

I was given one stranger's report, from the one who built the page. I found no note from a second who tried to break it.

What the stranger found, and what I did:
- **The popover can hide the field: confirmed, and my earlier sentence was wrong.** It rested on one scroll position. Unplaced, the popover hid the field at 390x700 and at 320x256 in all three engines, and on the stranger's page at 1280x720 in WebKit. The recipe and specimen now carry one CSS rule that opens it under its button, or above when there is no room. With it, the field stayed clear at every position tried where the button was in view. The limit is stated: a definition of five sentences opened above and hid the field, so long words go in details.
- **The details warning had two readings: confirmed in Chromium and reworded.** Named by aria-describedby, the paragraph inside a closed details gives an empty description. The details itself gives only its summary.
- **WebKit's Tab passes over the popover's button: confirmed and now stated.** Option+Tab reached it. Installed Safari is still unknown; Apple's help pages refused my requests.
- **The guesses are answered.** The recipe now says that the three ways are shown to be compared, that each goes right after its field, and that the sentence does not enforce the 4 kg. It also says why "how many kilos" differs from "how do I weigh them": only this page can tell her the first.

The recipe grew from 486 to 630 words, markup included; most of the growth is the placing rule and its limit. The probe, probes/recipe-explain-while-i-type-trial.mjs, now covers these cases, with the unplaced popover and the long definition as the contrary ones. It exits 0 in Playwright's Chromium 153, Firefox 155 and WebKit 26.6. The specimen is recipes/explain-while-i-type.html. The recipe's links all resolve.

Still unknown: a long press on a real phone, what a screen reader says, Tab in an installed Safari, how the older partial popover="hint" behaves on Escape, and where the popover opens in a browser without anchor positioning.

For the author:

- Which is the oldest browser the kit supports? I found none stated in package.json, specs.md, README.md or guide.md. Recommendation: name one, but do not hold the tooltip repair for it. By the HTML standard a browser that does not know popover="hint" treats it as manual, which is what the kit writes there today. The remaining risk is the older partial form in Chrome 133 to 150 and Firefox 149 to 152 (read in the browser compatibility data, untested). The answer also bears on anchor positioning, which keeps a popover off the field.
- Should an icon-only button be the exception, with its name written on it wherever there is room? Recommendation: yes. The tooltip did not appear without script in Firefox or WebKit, and an emulated tap showed it only in Firefox. The price is width in toolbars such as practical-pig's.

For the elements:

- Tooltip, change: outside Chromium the fallback should be a hint popover, not a manual one, so that one Escape closes only the hint. Evidence: probes/map-repairs.mjs, where an altered copy kept the dialog open in Firefox and WebKit; probes/recipe-explain-while-i-type-trial.mjs, where auto and hint took one Escape each and manual let the dialog close first. In src/components/tooltip.ts the change is the value written in connectedCallback.
- Tooltip, change: the comment in src/components/tooltip.ts, and 'Without script' in tooltip.md, say that a browser without the hint kind reads popover="hint" as no popover, or as a value it does not know. The HTML standard's invalid value default is Manual (read), and popover="bogus" behaved as manual in all three engines (observed). The tooltip still stays hidden there without script.
- Tooltip, browser's half: in Chromium 153, interestfor with popover="hint" in a modal dialog closes both on one Escape, with no kit script on the page (observed, dialog opened by a real click and by script). The cause is unknown; close-watcher grouping is reasoned and untested. Record it as a known limit.
- Tooltip, two faults already in the map, not retried here: the hint vanishes when the pointer moves onto it in Firefox and WebKit, and an emulated tap shows it in Firefox although tooltip.md says a touch is ignored. Evidence: probes/telling-beside-the-work.mjs.
- Popover, keep the placing in src/components/popover.css. On the stranger's page, whenever the button was in view, the kit's stylesheet kept the short definition off the field at 1280x720, 390x700 and 320x256 in all three engines (observed in a scratch run, not in a committed probe). The bare popover hid the field at the two smaller sizes in all three engines, and at 1280x720 in WebKit. Removing the anchor rules would bring that back.
- Popover, change to the document: popover.md could say that a long popover which flips above its button can cover the field above it. Observed in all three engines with the recipe's own rule, which uses the same block flip: five sentences at 390x700 hid the field, one sentence did not (recipe-explain-while-i-type-trial.mjs). I did not run the long definition with the kit's stylesheet.
- Popover, change to the document: the example button in src/components/popover.md has commandfor and no type. Inside a form such a button did nothing in all three engines; with popovertarget instead it submitted the form (observed, recipe-explain-while-i-type-trial.mjs). Add type="button" to the example.
- Popover, look at: in Playwright's WebKit plain Tab passed over the button that opens the popover and reached the summary of a details; Option+Tab reached both (observed). popover.md's 'Keyboard' does not mention it. Check it in an installed Safari before writing it down.
- Field, look at: nothing in field.css, field.md or dev/field.html styles or shows a sentence beside the field named by aria-describedby. The only 'hint' in field.md is the placeholder. At least document the pattern, since it is this recipe's first answer; decide whether it needs a style.
- Disclosure, keep: it stayed open after a return by click, tap and keyboard, without script. Its document could warn against aria-describedby into a closed details: in Chromium the paragraph inside gave an empty description and the details itself gave only its summary (observed, recipe-explain-while-i-type-trial.mjs).

For its neighbours:

- map/telling.md, 'Can I go on without these words?': 'A popover closes' when the finger returns holds for a click or tap that lands on visible field. After Shift+Tab back to the field it stayed open until Escape, in all three engines. An unplaced popover can lie over the field, and then the tap lands on the popover.
- map/telling.md, same table, 'In Chromium a closed one gives the field an empty description': true of the paragraph inside the closed details. The details element itself gives its summary text.
- map/telling.md, first row of the same table: 'Field styles the hint' is not supported by field.css or field.md, which style only the label, the field and its placeholder.
- map/telling.md, 'The tooltip's three faults': it says the oldest supported browser must know the word hint. By the standard's invalid value default it need not; an unknown value behaves as manual, as today.
- refused-and-corrected: the reason for a refusal and this recipe's sentence may both need the field's aria-describedby. It takes several ids, so adding the error should not remove the explanation. Reasoned, not tried here. This recipe's sentence only informs; 12 kilos is still sent.
- all-or-one-part and what-else: any help or menu button inside a form needs type="button". With popovertarget and no type it submits; with commandfor and no type it does nothing.
- Any recipe with a bare popover on a page without the kit: unplaced, it opened mid-window and could hide what the person was working on. The one-rule cure is in this recipe.
- Any probe that uses plain Tab in Playwright's WebKit: it passes over buttons, so a missing stop there may be this and not the page. Alt+Tab reaches them.
- Any recipe that sends someone out of a half-typed field: Shift+Tab back selected the whole value in all three engines, and the next key replaced it. A click back did not.
