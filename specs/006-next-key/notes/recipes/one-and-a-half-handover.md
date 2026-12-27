# Handed over: one-and-a-half

What the Opus lead of this recipe reported when it finished, copied from the log of the run. The [recipe](../../recipes/one-and-a-half.md) went through a review afterwards, so where they differ the recipe wins. Paths are from `specs/006-next-key/`.

The recipe is repaired: recipes/one-and-a-half.md, with its specimen one-and-a-half.html and its probe probes/recipe-one-and-a-half-trial.mjs. The prose grew from about 500 to 647 words, because the strangers' guesses were missing words. The probe passes in Playwright's Chromium 153, Firefox 155 and WebKit 26.6. It now also checks that the recipe prints the specimen's code exactly, and it runs the server's line as printed.

**The recommendation stands.** What decides is whether a comma or a point can turn up in the figure.
- A measure takes text with inputmode="decimal" and a pattern of at most two decimals.
- A whole figure that may reach the thousands takes text, digits only.
- A small count takes a number field with a max.
- A rough amount takes a range with an output.
- Two ends of a range take two fields.

**What the stranger found.** I had one report to work from, the builder's; I saw no note from a second stranger. I reran the builder's probe and everything it reported came out the same.

**What changed in the recipe**
- **Jars** have max="99", which refuses 1000 and 2000. It does not refuse "2.000", which is valid and reads as 2. The recipe says so, and has the server take digits only.
- **"1,5" jars** can be sent as 15, and the server cannot tell. The recipe now says where the number field ends: if a wrong count is costly, use the digits-only text field.
- **The table of browsers** has a Firefox column, and WebKit is split by language: 1.5 in Italian, 15 in English. My earlier table gave 1.5 with no language.
- **The weight after Back** now returns and is judged again. autocomplete="off" was emptying it, so I removed it; the probe keeps it as the control.
- **The bound** speaks only of a figure the pattern takes. "20.001" used to say "At most 20 kg", which hid the real fault.
- **The slider's example** is now sweetness. The cut height in millimetres could be read as a measure.
- **The server** has a one-line reader in the recipe. The form uses method="post", and "Did it take?" says where the answer stands.
- **From and To** are marked optional and have a hint. The recipe says plainly that this form accepts 2000 to 1000, links to the rule in "It said no", and warns to compare as numbers.

**Settled since:** the browser's bubble does show the title text in Chromium (seen in one headless screenshot), although validationMessage leaves it out.

**Still unknown:** installed Safari, Chrome with English menus on this Mac, a phone's decimal keypad, and whether a screen reader says the slider's figure twice. Installed Chrome 159 in Italian was observed in the earlier round and not run again.

For the author:

- May a measure be limited to two decimals? I recommend yes. It refuses "1.234", which is a thousand to one reader and one and a bit to another, without any script. The price is that anyone who needs grams must be given a field in grams. If three decimals are needed, show the figure as understood in the smaller unit ("1234 g").
- Should a small count stay a number field? I recommend yes, with a max, for counts where a slip is cheap and the arrows help. The price is observed: "1,5" becomes 15 in Playwright's Chromium and in WebKit in English, and "2.000" reads as 2 everywhere. If you prefer one rule with no exception, use the digits-only text field for every whole figure and lose the arrows.
- Will you type "1,5", "1.234,5" and "2.000" into a number field in your own Safari? It takes a minute and closes the last desktop unknown. I recommend it for the record only: the recipe does not depend on it.

For the elements:

- Field: src/components/field.md does not say when a number field is unsafe. Finding: one sentence and one example (text, inputmode="decimal", a pattern, the unit in the label) would settle it; no CSS or script is needed. Evidence: "1.234,5" becomes 1.2345 in installed Chrome 159 in Italian, and "2.000" reads as 2, valid, there and in Playwright's three engines (probes/recipe-one-and-a-half-chrome.mjs, probes/recipe-one-and-a-half-trial.mjs).
- Field, in the kit's own specimens: dev/demo.html line 115 and examples/app/index.html line 113 ask for Kilograms with type="number", while src/components/properties.md uses text with inputmode="decimal" for a size. The two disagree on the same kind of figure. Proposed: move the two Kilograms fields to text. (Line numbers are from my earlier round, not checked again.)
- Slider: src/components/slider.md shows a range with no figure beside it and does not mention output. Finding: the figure needs an output outside the label, left empty in the HTML and written by script on input, reset and pageshow. Evidence: a figure written in the HTML stayed at 1200 without script while the form sent 3000 (notes/recipes/one-and-a-half-trial.md, on the specimen's first version). The output appears as a status in Playwright's accessibility snapshot, beside a slider that already gives its value; whether a screen reader then says the figure twice is unknown.

For its neighbours:

- map/answers.md, "Must the figure be exact?": it says Chrome's behaviour in Italian is unknown and can overturn the group. It is now observed for installed Chrome 159: "1,5" is read as 1.5, "1.234,5" as 1.2345, "2 kg" as 2. The group stands. I did not edit the map.
- map/answers.md, same table: the WebKit column gives "1,5" as 1.5 with no language. That is WebKit in Italian. With the browser's language set to en-US it gives 15, valid. The sentence "Only Firefox was seen to follow the page's" still holds: WebKit follows the browser's language, and Playwright's Chromium followed neither.
- map/answers.md, same section: the count row says "There is no comma to lose". "2.000" in a whole-number field reads as 2 and is valid, so the near miss there (whether a decimal mark can occur) should become whether any comma or point can occur.
- map/answers.md, same section: the pattern [0-9]+([.,][0-9]+)? accepts "1.234"; the recipe's pattern stops at two decimals and refuses it.
- docs/next/1-recipes.md line 110 shows the weight as a number field with min, max and step; the evidence disagrees with that lead.
- It said no (recipes/refused-and-corrected.md): the recipe now links to its section "The document" for two answers that disagree. That rule compares dates as text; for figures it must compare as Number, since as text "900" comes after "1200". A clause there would help. Also, title text on a pattern does appear in Chromium's bubble but is missing from validationMessage, so its script, which falls back to validationMessage, would lose those words in Chromium (reasoned from its code, not run).
- Did it take? (recipes/did-it-take.md): the recipe links to it for where "Added: 1.5 kg" stands.
- practical-pig, for its own session: Tolerance, mm (app/pick.html line 338) is a number field read through valueAsNumber, so it carries the same risk; moveLine (line 1745) already reads a comma as a point.
- Two notes describe earlier versions of the specimen and were left as written: notes/recipes/one-and-a-half-trial.md and notes/recipes/one-and-a-half-built.md with its page and probe.
- The link check reports two broken links, both in orchestration.md, to decisions.md and tasks.md, which phase 2 has yet to write. None is in this recipe.
