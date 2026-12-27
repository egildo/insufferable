# Did it take: trying to break it

## The answer

The weightiest assumption breaks: that a key "names this one addition". With the script, a second batch equal to the last cannot be added. The page sends the old key, the server says "Added", and there is still one batch. Five more breaks worked, and one in the old answer.

## What I saw

All **observed** with [the probe](../../probes/recipe-did-it-take-break.mjs): the recipe's code as printed, a route playing the server's table, Playwright's Chromium 153.0.8010.12, Firefox 155.0 and WebKit 26.6, alike in all three. Presses are by keyboard.

| Break | What happened | Smallest repair (reasoned, not tried) |
| --- | --- | --- |
| Two equal crates: she adds Quince 9 kg, empties the fields, writes the same again, presses | Two presses, one batch, "Added: Quince, 9 kg." A third press is the same. A change of kilos adds | After a yes, take the new key at her next typing in the form, as well as at a changed press. A bare second click still repeats safely |
| Answer lost on *Add*, then she presses *Add it and print a label* | "Not added yet: Quince, 9 kg. This form has already added Quince, 9 kg. Press again to add this one too." She does: two batches | Say whether the button is part of the "contents". The same button again gave one |
| A third button, *Keep as a draft*, with `formaction="/drafts"` | The draft is posted to `/batches` | Read the button's `formaction` attribute before the form's |
| A new field named `action` | `form.action` is now the field. Nothing reaches `/batches`, and every press says "Press again: it will not be added twice" | `form.getAttribute('action')` |
| A photograph field and `enctype="multipart/form-data"` | Sent URL-encoded, the picture left behind, and the answer is "Added" | Send the `FormData` itself when the form is multipart |
| A fruit written in Hebrew | The sentence draws the 9 before the name: "Adding 9 ,חבוש kg". With the name isolated it does not | Wrap names in `<bdi>`, or in the isolate characters U+2068 and U+2069 |
| Old answer: the server's "no rows" is a blank line | No rows, and "Ada's batches, as of now." *No batches yet* is never said | `list.trim()` |

The first row is the one to act on. *What breaks it* warns that a key made from the contents turns two equal batches into one. The page's own rule for renewing the key does that to two in a row. Without the script the redirect brings a new key, so the same two presses should add two (**reasoned**).

The third and fourth rows make "A new field or a third submit button changes nothing" false.

**Did not break.** Enter twice while waiting: one batch. A name of 420 characters: said whole. A second copy of the form, which the script never finds: posts plainly, once. A press before a late script: one plain post. Typing before a late script, then pressing: one batch and the right words.

**Links, read.**

- HTML, [the button element](https://html.spec.whatwg.org/multipage/form-elements.html#the-button-element): holds. With no `type` and a `command`, a button is not a submit button, and inside a form its activation returns before the command.
- [RFC 9110 9.2.2](https://www.rfc-editor.org/rfc/rfc9110.html#section-9.2.2): holds. It is a *should not*, and some clients guess. The recipe leaves out the second exception, knowing the request was never applied.
- [GOV.UK buttons](https://design-system.service.gov.uk/components/button/), in passing: holds.

## What surprised me

- The table's "double-clicks … one: same key, same contents" and the lost second crate are one rule. The server cannot tell them apart, so only the page can, by noticing that she typed.
- WebKit's `Range` rectangles did not show the reordering that its screenshot did. The probe compares pictures.

## What I could not settle

- Whether two equal batches in a row are common in her work. It decides how bad the first row is, not whether it happens.
- Installed browsers and screen readers. A second "Added" with the same words may not be announced at all.
- Whether the repairs hold. None was run.
