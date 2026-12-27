# Whose value is this: read, held, taken

## The answer

No candidate serves all three jobs. A value only read can be text tied to its name (`output` or `dl`). A value held can be `readonly` only if it is a text control; a `select`, checkbox or colour input needs something else. A text to take away is easiest in a `readonly` field, and worst in a `pre`.

Probes: [main](../../probes/recipe-whose-value-held.mjs), [follow-up](../../probes/recipe-whose-value-followup.mjs). *Observed* means Chromium 153, Firefox 155 and WebKit 26.6 under Playwright, alike unless said, with and without the kit unless said.

## What I saw

### A. Only read (all observed)

| Written as | Tab stop | Accessibility tree | Sent | `reset()` after a script changed it |
| --- | --- | --- | --- | --- |
| `label`, `output` | no | status "Fire rating" | no | restores |
| two `span`s | no | loose text | no | stays changed |
| `dl` outside the fieldset | no | term, definition | no | stays changed |
| `input readonly` | yes | textbox | yes | restores |
| `input disabled` | no | textbox, disabled | no | restores |

- observed: in `fieldset.properties`, a read row without a mark puts its name in the mark's column and its value in the name's column. A read-only input does the same, and widens that column for every row. An empty first cell lines the names up.
- observed: even then an `output` stops at the unit's column; an input without a unit spans it. The kit's selector names only `input` and `select`.
- observed: redrawing the container with `innerHTML` replaces the `output` with a new element. Setting its `textContent` keeps the element and changes its text. Speech is **unknown**.
- observed: without the kit, a triple click on an `output` or `span` row takes "Fire ratingREI 60".

### B. Held while a question stands (observed)

| Control | `readonly` | `disabled` | `aria-disabled`, `aria-readonly` alone |
| --- | --- | --- | --- |
| text, `textarea` | holds, keeps focus, sent | holds, focus to body, not sent | holds nothing |
| `select`, checkbox, range | holds nothing | same | holds nothing |
| colour | focus stays; picker **unknown** | focus to body, not sent | focus stays; picker **unknown** |

After focus falls to the body, the next Tab still reaches **Go on**. A `select` was clicked only in Chromium with the kit.

| Instead | Keeps | Loses |
| --- | --- | --- |
| `disabled` and a hidden input of the same name | the answer, sent | focus; the copy must be removed on release, or the value is sent twice |
| text shown, control `hidden` | the answer, sent | focus; the label still points at the hidden control |
| hold nothing, compare on **Go on** | focus, keys | the screen may differ from what was asked; the app must notice |
| `select`: disable the other options | focus, answer, sent | the other options grey; the app must restore which were disabled before |
| range: `min` and `max` set to the value | focus, value, sent | the thumb jumps to the start, so it shows the wrong value |

- reasoned: practical-pig's `prop` is a text input, so `readonly` works there. The pattern fails when an inspector puts a select or colour in the row.
- read: a `readonly` input is [barred from validation](https://html.spec.whatwg.org/multipage/input.html#the-readonly-attribute), even where the attribute does not apply.

### C. Taken away (observed)

| Written as | Tab stop | Select all takes | Long text by keyboard |
| --- | --- | --- | --- |
| `code` in a paragraph | no | the whole page | |
| `pre` that scrolls | Chromium, Firefox; not WebKit | the whole page, even when focused | scrolls where it is a stop |
| `input readonly` | yes | its text | |
| `textarea readonly` | yes | its text | scrolls; in WebKit by Page Down or End, not arrows |

- A triple click on the long text takes one line, in `pre` and `textarea` alike.
- The stubbed `writeText` received exactly the text. When it rejected, the status stayed empty, because the script writes "Copied" only on success. The field still selects its own text.

## What surprised me

A held `select` can keep focus and answer with native attributes alone, by keyboard. The same trick on a range keeps the value and draws it wrong. A `textarea readonly` was not worse than a `pre` for taking text. Its cost is that it [looks like a field](../map/answers-answers-not-typed.md). An `output` row did not line up.

## What I could not settle

- What a screen reader says for any of these.
- Pointer choice in a native `select` popup, and any choice in a colour picker.
- Whether a pointer selection in a disabled field can be copied. The page reports the selected string in all three, but Chromium's field reports none selected, and the [earlier note](../map/answers-answers-not-typed.md) says Chromium refuses.
