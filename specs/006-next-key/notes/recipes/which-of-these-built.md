# Which of these, built by a stranger

## The answer

The recipe's form and script work as written, and its claims about what is kept and lost held. Put inside an ordinary page, the script stops if any other form comes before this one. The table's switch and pressed button have no markup, so mine are guesses.

[The page](./which-of-these-built.html) sets the form in an article with a list of past batches. [The probe](./which-of-these-built.mjs) runs it.

## What I saw

Observed lines are from the probe, in Playwright's Chromium 153, Firefox 155 and WebKit 26.6, alike unless said.

### Where it differed from the recipe, or went past it

- **Another form first breaks the script** (observed). With a search form in the header, `document.forms[0]` is the search form. The script throws on `variety.options`, the list stays whole, and nothing is filtered or said.
- **Resetting the form leaves it wrong** (observed, by calling `reset()`; the recipe has no reset button). Season returns to Autumn, the variety list still holds only Pink Lady, and the line still says "No Vranja in spring".
- **A saved pair that no longer agrees empties on load** (observed). If the server marks Spring and Vranja as selected, the page opens with an empty variety and the message. The recipe only speaks of a season the person changes. A batch being edited would lose its variety untouched (reasoned).

### What held

- Vranja, then Spring, empties the field, says why, and Save is refused. Back to Autumn restores Vranja (observed).
- Typing "su" on the closed Season field passes through Spring and ends on Summer with Vranja kept (observed). The message "No Vranja in spring" is written and cleared on the way.
- Back restores season, variety and cooking (observed). The control, `offer()` run at once, lost Belle in all three engines. It lost Vranja too in Firefox and WebKit, but not in Chromium.
- Without script the list is whole (observed). An empty checkbox group sends no name, and a second press leaves a radio set (observed).
- `select multiple`: one ArrowDown discarded the set, except in Chromium under the kit's stylesheet (observed), as the recipe says.
- ARIA in HTML allows `switch` on a checkbox, and also `button` with `aria-pressed`, which the table does not mention ([read](https://www.w3.org/TR/html-aria/#el-input-checkbox)).

## Where I had to guess

- **The switch.** "Outside the form" could mean outside the `form` element, or only not sent by it. I took the first. The recipe gives no label, script or example, and nothing for a change that fails.
- **The pressed button.** No markup. I added `type="button"`, without which a button inside a form sends it, and a one-line script to flip `aria-pressed`.
- **One checkbox for yes or no.** No markup and no word on the unticked case. The recipe says an empty group sends nothing, so I infer the same for one box.

## Where two readings were possible

- **Is Season an answer or a filter?** It has a `name`, so it is sent, and Autumn is sent even if nobody chose it (observed). "The server checks the pair" suggests an answer. Then it is an answer the person never gave.
- **"Says why."** The line sits beside the field but is not tied to it with `aria-describedby`. A person returning to the field later may not hear why it is empty (reasoned).
- **"Save is refused."** By what? I read it as the browser's `required` check. A `novalidate` form or a script calling `submit()` would pass (reasoned).
- **Method.** The `form` has none, so it is sent as GET, into the address (observed). For a saved batch I would expect POST. I left it.

## What surprised me

The script's comment about Back is right, but in Chromium the wrong version still passes if you test with Vranja.

## What I could not settle

- Whether installed browsers restore the same way.
- Whether arrow keys on a closed select change the value or open the list.
- What a screen reader says for the radio descriptions and the "No Vranja" line, including one written during load.
