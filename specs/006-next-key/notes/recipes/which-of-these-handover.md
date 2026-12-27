# Handed over: which-of-these

What the Opus lead of this recipe reported when it finished, copied from the log of the run. The [recipe](../../recipes/which-of-these.md) went through a review afterwards, so where they differ the recipe wins. Paths are from `specs/006-next-key/`.

I repaired the recipe at recipes/which-of-these.md, with its specimen (recipes/which-of-these.html) and probe (probes/recipe-which-of-these-trial.mjs). The prompt speaks of two strangers, but only the builder's report and files exist. I found no note from the one who was to break it, so that check is still owed.

**The recommendation stands:** use the native controls, chosen by one fact: does the person read the answers in order to choose, or arrive with the word? A script is needed only where one answer rewrites another. If the pairs are few, one grouped select avoids it. My mind would change about long lists of several if Firefox and WebKit kept the set in `select multiple`.

I reran the builder's probe. Its three faults are real in all three engines, and all are repaired:
- **Another form first broke the script.** The script now finds its form by `id`.
- **A form reset left the list and message stale.** One added line restores the whole list first.
- **A saved pair that disagrees was emptied on opening.** It now stays as it stands until the person changes the season. The server judges the pair.

**Where the builder had to guess, the recipe now has words or markup:**
- the switch, the pressed button and the yes-or-no box have markup;
- the form posts;
- "Save is refused" now names `required`;
- the message is tied to the field with `aria-describedby`;
- a `select` without an empty first option sends an answer nobody gave.

**The probe** now takes the recipe's own two code blocks and runs them after a search form. It also checks that the specimen carries the same scripts. Each of the new repairs except the form lookup has a case that fails without it; for the lookup, the builder's probe shows the old failure. The probe exits 0 in Playwright's Chromium 153, Firefox 155 and WebKit 26.6.

**Length:** the recipe grew. It is 614 words outside the code by a plain word count, against the 413 I reported before, which may have been counted differently. The growth is the missing words above.

**Still unknown:** what a screen reader says, including when typing only passes through spring; how installed browsers and touch behave; and whether an arrow on a closed select changes the answer away from a Mac. Here it opened the list in all three engines and changed nothing.

The link checker reports two broken links, both in orchestration.md, to decisions.md and tasks.md, which are not written yet.

For the author:

- When is a checkbox drawn as a switch? The standards do not settle it: ARIA in HTML allows the role (read), and the Authoring Practices call switch, checkbox and toggle button often interchangeable. I recommend one house rule, written in choice.md: a switch takes effect at once and stands outside the form; anything sent by Save is a checkbox. The price is that the demo's switch, which stands in a form with a button, must change.

For the elements:

- choices (src/components/choices.md): its last line says rows of checkboxes are not built. They are: class="choices" around checkboxes drew the same rows in three engines (observed by the map's lead, probes/answers-lead.mjs; I did not rerun it). Repair the document.
- listbox (src/components/listbox.md): it recommends `multiple` without a warning. With two options chosen, one arrow leaves a single choice in Firefox and WebKit, and in Chromium without the kit's stylesheet; with the stylesheet, Chromium keeps the set (observed, probes/recipe-which-of-these-trial.mjs, and again in the builder's probe). Add the warning and point to checkboxes.
- listbox: a single list with `size` can be emptied by clicking the chosen option again, or by Space, only in Chromium with the kit's stylesheet. Firefox never emptied it; in WebKit only Space was tried, and it did not (observed, same probe). The kit's stylesheet therefore changes behaviour as well as looks, and the document should say so.
- choice (src/components/choice.md): it draws checkbox and switch and does not say when to use which. It also says only Safari has the `switch` attribute. The scout read it in the HTML standard; of the three Playwright engines only WebKit knows it (observed). Repair both sentences.
- choice: say that a switch which acts at once needs `autocomplete="off"`, or a script that reads it when the page is shown. Without it, Back restored the tick but not its effect in all three engines: ticked, still kilograms (observed, probes/recipe-which-of-these-trial.mjs).
- segmented (src/components/segmented.md): say that a radio group cannot be emptied by the person (Space on the chosen radio does nothing, observed in three engines), so "neither" must be written as an answer. Say also that it sends an answer and is not a set of tabs; its own example, "View: List, Grid", sits on that border.
- field and select: nothing to add for a dependent list. The element cannot know that a rewrite is the same question, nor that a saved pair was never touched, so the app keeps both facts (reasoned; the recipe's script is observed to work).

For its neighbours:

- Any recipe whose script starts from `document.forms[0]`: a search form in the header takes that place and the script stops (observed, notes/recipes/which-of-these-built.mjs). Give the form an `id`.
- Any recipe whose script rewrites a list or field: do it at `pageshow`, not while the page is being read. Narrowing early lost a winter-only variety after Back in all three engines. Test with an answer the first list does not hold: with Vranja, which autumn also offers, Chromium passes even when the script is wrong (observed). A form reset needs the whole list put back first (observed).
- whose-value: a saved answer that disagrees with another must not be emptied by the script on opening; this recipe now leaves it standing (observed). A saved answer no longer offered makes a dropdown send its first option; put back as `selected disabled`, it is not sent at all (observed).
- all-of-these: an empty radio group, checkbox or list sends no name at all, so a server cannot tell "cleared" from "not asked" unless it knows what the form held (observed).
- did-it-take: this recipe now links there for a switch whose change can be refused. That recipe does not name a switch: a search for the word found only a printer that is switched off. One sentence there would complete the link. A switch that acts at once claims to be on before anyone has agreed (observed by the map's scout).
- place-answer-or-view: this recipe links there for tabs against a segmented control. The file now exists and the link holds.
- map/answers.md, the row "I changed the season": it proposes setting the old value back after the rewrite. That is not enough. Typing "su" sends `change` for Spring, then Summer, so a rewrite that reads the field's last value loses Vranja; the script must remember what the person last chose (observed). practical-pig's clashSets reads the old value at each rewrite and falls back silently, but it runs when the panel opens or the file changes, not while someone types through another select (read), so typing through is not its case.
- notes/recipes/which-of-these-trial.md describes an earlier specimen where it says Belle is lost after Back and that the page without script keeps autumn's list. Neither is true of the present specimen (observed). I did not edit the note.
