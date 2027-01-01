# Card: explain-while-i-type

A reader's card of [the recipe](../../../006-next-key/recipes/explain-while-i-type.md), 1 January 2027. Line numbers are that file's.

**Question.** Where should help text go: a hint, a details element, a popover or a tooltip?

**Answer.** If the person cannot do without the words, put a sentence by the field; if they can but may want them while typing, use details; use a popover only for a short definition and a tooltip for nothing they need.

**Advice.** one page as it is, reworded. Short, one decision, plain HTML; only the kit sentences need to move.

## Samples

| Line | Lines of code | What | The kit | A server | Proved by |
| --- | --- | --- | --- | --- | --- |
| 13 | 15 | A form with a described hint, a details and a popover | no | yes | none found as printed; recipe-explain-while-i-type-trial.mjs tests a specimen that differs (no kit) |
| 31 | 1 | CSS that places a popover under its button | no | no | the same line is in explain-while-i-type.html, tested by recipe-explain-while-i-type-trial.mjs with and without it; no kit |

## Sentences of the study

| Line | Words | Do |
| --- | --- | --- |
| 7 | The reason an answer was refused belongs to It said no | reword |
| 11 | All three ways, to compare them. | keep |
| 39 | The kit's stylesheet does this already. | move to the kit |
| 55 | and the kit asks it to say more than the button's name. | move to the kit |
| 57 | The kit's tooltip writes hint, so in Firefox and WebKit one Escape closes the hint alone. | move to the kit |
| 57 | no word of ours cures that | reword |
| 61 | observed on the specimen, which adds a tooltip, by its probe | move to the evidence |
| 65 | A field needing two paragraphs of essential explanation would change my mind | move to the evidence |

## General facts

| Line | Fact | Standing |
| --- | --- | --- |
| 35 | Pointing aria-describedby into a closed details gave Chromium an empty description; pointing at the details itself gave only its summary. | observed |
| 37 | A popovertarget button without type="button" in a form sends it and opens nothing. | stated bare |
| 39 | An unplaced popover opens mid-window and can hide the field; position-area plus position-try-fallbacks places it by its button. | observed |
| 39 | position-area needs Chrome 129, Firefox 147 or Safari 26. | read, with a source |
| 47 | An open details stays open when focus returns to the field; an auto popover closes on click or tap elsewhere and stays open by keyboard until Escape. | observed |
| 49 | In Playwright's WebKit, Tab reached a summary but skipped the popover button; Option+Tab reached both. | observed |
| 51 | Shift+Tab back into a field selects its text, so the next key replaces it. | stated bare |
| 55 | Without script an interestfor tooltip appeared only in Chromium, and an emulated tap showed it in no engine. | observed |
| 57 | Inside a dialog, Escape closes an auto or hint popover first, but a manual one lets the dialog close; Chromium's interestfor closes both. | observed |

## Said elsewhere

- src/components/popover.md:40 placed under its button, flipping above: agrees
- src/components/tooltip.md:10 never where a person learns something needed: agrees
- src/components/tooltip.md:12 on buttons and links, not only icon buttons: line 55 says icon buttons, which is narrower
- src/components/tooltip.md:13 one Escape closes the dialog too where interestfor exists: agrees
- src/components/tooltip.md:68 without script the platform alone shows it: agrees
- manual.md:99,105 popover for a definition, tooltip for nothing needed: agrees

## Missing for a stranger

- A tooltip sample, though the page discusses tooltips
- Support for popover and interestfor
- That the CSS line must target the popover's id or class in their page
- The measured sizes (five sentences) depend on this font and width

## No longer true of the kit

Nothing found.
