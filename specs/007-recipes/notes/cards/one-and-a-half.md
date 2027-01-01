# Card: one-and-a-half

A reader's card of [the recipe](../../../006-next-key/recipes/one-and-a-half.md), 1 January 2027. Line numbers are that file's.

**Question.** Should I use input type=number for decimals? How do I accept a decimal comma?

**Answer.** For any figure that may contain a comma or point use a text field with inputmode="decimal" and a pattern, because number fields can silently change it.

**Advice.** one page as it is, reworded. Self-contained, kit-free, with a striking observed table; it needs only its cross-references rewritten.

## Samples

| Line | Lines of code | What | The kit | A server | Proved by |
| --- | --- | --- | --- | --- | --- |
| 19 | 41 | Form with a decimal text field and bounds, a small number field, a range with output, two digit-only fields | no | yes | recipe-one-and-a-half-trial.mjs checks the printed block is contained in the specimen (less its Clear button) and tests the specimen; no kit stylesheet |
| 74 | 1 | Server-side reading of the weight | no | no | recipe-one-and-a-half-trial.mjs evaluates the function taken from the .md |

## Sentences of the study

| Line | Words | Do |
| --- | --- | --- |
| 66 | The specimen keeps a Clear to show it. | drop |
| 67 | With the script of It said no, write them in data-pattern-mismatch instead. | reword |
| 68 | Number fields tied by min and max refuse good figures. | reword |
| 68 | The rule that compares two answers is in It said no | reword |
| 78 | in the place Did it take? gives it. | reword |
| 82 | Specimen; probes of the page, installed Chrome and number fields. | move to the evidence |
| 92 | The advice here departs from it, because of the table above. | keep |
| 98 | Use text for every measure. The writer pays a few lines of script | keep |
| 100 | Safari cannot change this: Chrome fails. | reword |

## General facts

| Line | Fact | Standing |
| --- | --- | --- |
| 7 | type="number" accepts 2.000 and reads it as 2. | observed |
| 64 | 1.234 is ambiguous between locales; allowing at most two decimals refuses it. | reasoned |
| 68 | Compare two typed figures as numbers: as text, 900 sorts after 1200. | stated bare |
| 70 | min and max do not apply to a text field; set the bounds with setCustomValidity. | stated bare |
| 86 | Typed 1,5 in a number field became 15 in Chromium 153, and in WebKit 26.6 in English. | observed |
| 87 | Typed 1.234,5 in a number field became 1.2345 in Chrome 159, Chromium and WebKit. | observed |
| 92 | With autocomplete="off" a typed value comes back empty after Back. | observed |
| 92 | HTML keeps type=range for figures whose precise value does not matter. | read, with a source |

## Said elsewhere

- src/components/field.md:11 a measure is a text field with inputmode=decimal and a pattern, since a number field may send 1,5 as 15: agrees
- src/components/table.md:52 uses the same pattern and title: agrees

## Missing for a stranger

- The date and operating system of the number-field table (macOS is said only in the README)
- What happens to the slider's output and the bounds without script is said, but not how a server should answer a refusal
- Units and locales other than comma and point (spaces, Arabic digits) are not covered

## No longer true of the kit

Nothing found.
