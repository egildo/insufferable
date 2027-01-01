# Card: which-of-these

A reader's card of [the recipe](../../../006-next-key/recipes/which-of-these.md), 1 January 2027. Line numbers are that file's.

**Question.** Radio buttons, select, checkboxes or a switch: which control should I use?

**Answer.** If the person reads the answers in order to choose, show radio buttons or checkboxes; if they arrive knowing the word, a select or a text entry.

**Advice.** split: a short page and a longer one. The choosing table is a page most people want; the dependent-select script and what is sent or lost is a second, fuller one.

## Samples

| Line | Lines of code | What | The kit | A server | Proved by |
| --- | --- | --- | --- | --- | --- |
| 19 | 53 | Form with described radios, a select that narrows another without losing the choice, checkboxes | no | yes | recipe-which-of-these-trial.mjs takes the html blocks from the .md, joins them in a page after a search form, no kit stylesheet; the POST is stubbed |
| 79 | 15 | A switch that acts at once and an aria-pressed Bold button | no | no | recipe-which-of-these-trial.mjs, same page, no kit stylesheet |

## Sentences of the study

| Line | Words | Do |
| --- | --- | --- |
| 10 | A textarea, or chips: see I may type one you have never stocked | reword |
| 75 | so that it can be marked when it is refused. | reword |
| 97 | A switch whose change can be refused is a press that waits for its answer | reword |
| 113 | Specimen and probe. | move to the evidence |
| 113 | with one exception: under the kit's stylesheet, Chromium's select multiple keeps its set. | move to the kit |
| 113 | Keeping it for what acts at once is our convention (reasoned). | reword |
| 121 | With the kit, a fieldset can take a class where its labels are its own children. | move to the kit |
| 121 | The first group here wraps its labels in paragraphs, so it changes its markup first. | move to the kit |
| 123 | Firefox and WebKit keeping the set in select multiple would change my mind about long lists of several. | move to the evidence |

## General facts

| Line | Fact | Standing |
| --- | --- | --- |
| 15 | In select multiple one arrow key discards the whole set. | observed |
| 66 | A script that changes a field's value sends no input or change event; dispatch one if others listen. | observed |
| 69 | After Back the browser restores answers late and needs the full option list, so narrow options at pageshow; reset needs the same. | observed |
| 97 | Without autocomplete="off", Back restores a switch's tick but not what a script derived from it. | observed |
| 97 | A toggle button in a form without type="button" submits the form. | stated bare |
| 101 | When narrowing one select by another, remember what the person chose, not what the field last held: typing in the first passes through other values. | observed |
| 105 | A select with no empty option sends a value nobody chose. | stated bare |
| 107 | A radio group cannot be emptied by the user, so 'neither' must be an option. | stated bare |
| 109 | An empty checkbox group sends nothing, not even its name. | observed |
| 113 | ARIA in HTML allows role="switch" on a checkbox. | read, with a source |
| 119 | One select with an optgroup per category and options naming both values cannot disagree with itself, at the price of repetition. | stated bare |

## Said elsewhere

- src/components/listbox.md:21 multiple loses the set, only Chromium with the kit stylesheet keeps it: agrees
- src/components/choice.md:25 role=radiogroup on a refused fieldset: agrees
- src/components/segmented.md:3 segmented is a radio group: agrees

## Missing for a stranger

- What the server at /batches must check, beyond one sentence
- Why the fieldset carries role=radiogroup, without the other recipe
- How a switch looks without a stylesheet (it is drawn as a plain checkbox; I infer)
- The Back behaviour is only for a page rebuilt, not one kept alive (said only in the README)

## No longer true of the kit

Nothing found.
