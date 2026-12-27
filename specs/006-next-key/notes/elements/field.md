# Field: what a page writer needs in the document

## The answer

`field.md` needs very little: `name` in its example, one sentence on the hint, one on `readonly`, and links to the recipes. Only the stale error is a real fault in copied markup. It is in [`dev/demo.html`](../../../../dev/demo.html) and [`examples/app/index.html`](../../../../examples/app/index.html), not in `field.md` or `insufferable init`, whose page has no field.

## What I saw

All **observed** with [the probe](../../probes/element-field.mjs) in Playwright's Chromium 153, Firefox 155 and WebKit 26.6, unless marked.

| Proposal | Verdict | Where |
| --- | --- | --- |
| Stale error | Serious, in two pages | Repair them; link [the measure recipe](../../recipes/one-and-a-half.md) in the opening lines |
| Hint | Earns one sentence | Opening lines, beside the example |
| Label | Not needed | `Reads` already covers both forms |
| Held field | Earns one sentence | `States` |
| File | Manual, with one line here | `Not built` |
| Date | Recipe, linked | Opening lines |

**The stale error.** In both pages, typing 5 and leaving keeps `aria-invalid`. A script that removes it on `input` clears it. Neither form has a single `name`, so they send nothing at all.

| Repair, typed into | 25 | 5 | `1,5` | `1.5` | Lines |
| --- | --- | --- | --- | --- | --- |
| Delete `aria-invalid` | sent | sent | 15; Firefox refuses | refused | 2, as now |
| Swap it for `max="20"` | refused | sent | 15; Firefox refuses | refused | 2 |
| The same with `step="any"` | refused | sent | 15; Firefox refuses | sent | 2 |
| Text with `pattern`, no script | sent | sent | `1,5` | `1.5` | about 5 |
| The same with the recipe's bounds | refused | sent | `1,5` | `1.5` | about 5, and 8 of script |

Under every repair the mark from the start is gone. `en-US` and `it-IT` agreed. Line counts are **reasoned**.

The smallest honest repair swaps `aria-invalid="true"` for `max="20"`: the browser then marks 25 only after a try (**reasoned** from `:user-invalid`). Only the text field cures `1,5`.

**Hint**, twenty words. Chromium's own accessibility tree:

| Markup | Name | Description |
| --- | --- | --- |
| `small` after, tied | Kilograms | the hint |
| `small` inside the label | Kilograms and the whole hint | none |
| `small` tied to nothing | Kilograms | none |

Firefox and WebKit, by Playwright's computed tree, also put an inside hint in the name. Their descriptions were not read.

**Label.** Holding the field and `for` gave the same name, and a click on the words focused the field. The chosen option did not enter a `select`'s name, with the kit's stylesheet or without.

**Held field.** `readonly` is reached by Tab, its text can be selected, it is sent, and when `required` and empty it passes. `disabled` is skipped and not sent. `aria-disabled` takes typing, is sent and is validated, so the sentence in `field.md` is right. On a `select`, `readonly` does nothing. The clipboard was not tried.

**File.** The button opens the chooser by Enter and Space, and the choice is sent. WebKit on a Mac needs Option+Tab to reach it. After Reset, an `output` written through `.value` is empty. Written through `textContent`, it keeps the old name in Chromium and Firefox. A `hidden` field inside its label is reached by no Tab. A `required` hidden field stops the form and cannot take the focus. Without script the button is dead, while a shown field works. A scripted example would contradict `Writes: None` and `Without script: The same`, so the example belongs in [the manual](../../../../manual.md), under *Choosing and composing*.

**Date.** In Chromium, typing year 20 without `min` is valid. With `min` it is refused. Six digits, year 202611, pass with `min`: only `max` would stop them (**reasoned**, not run). Firefox gave no value for year 20. WebKit took no typed date at all.

## What surprised me

- The two lines of `field.md` have no `name`. Copied into a form, they send nothing. Adding `name` is the cheapest repair here, and nobody proposed it.
- Much is already said: [`choice.md`](../../../../src/components/choice.md) ties a message by `aria-describedby`, and [the date recipe](../../recipes/the-day.md) says to give a `min`.
- The map's "starter" is `examples/app`. `scripts/init.mjs` is clean.
- [The date recipe](../../recipes/the-day.md) asks for `min` only. It should ask for `max` too, if the run above is confirmed. I did not edit it.
- The demo's red edge may be there to show the state. `dev/field.html` already shows it.

## What I could not settle

- Whether any screen reader reads the description, or an `output` changing.
- How a date is typed in installed Safari.
- The accessible description in Firefox and WebKit.
