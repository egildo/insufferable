# A stranger builds "one and a half"

## The answer

The recipe's block, copied unchanged into a small article with a list of batches, works in the three engines: the text fields keep what is typed, refuse `1.234,5` and `2.000`, and the script's bounds, Clear and the slider's figure behave. The gaps: the jar count accepts the figure the recipe warns about, From and To go unchecked, and the server is described but not shown.

[The page](./one-and-a-half-built.html), [the probe](./one-and-a-half-built.mjs).

## What I saw

All **observed** with the probe in Playwright's Chromium 153.0.8010.12, Firefox 155.0 and WebKit 26.6, set to `en-US` and `it-IT`, unless marked.

As the recipe says:

- `1,5` and `1.5` stay as typed. `1.234`, `1.234,5` and `2.000` are refused.
- Without script, 25 kg is sent and the slider shows no figure.
- After Clear no bound is left over and the slider's figure returns to 1200.
- `2.000` jars is valid. The server receives the string `2.000`, so "arrives as 2" holds once something parses it (reasoned).

Where what happened differed, or went further:

| Case | What happened |
| --- | --- |
| Jars: 1000, 2000, `2.000` | All valid. The recipe allows a number field "only while it stays below a thousand", and the markup has no `max` |
| Jars: `1,5`, Chromium, both languages | Becomes 15, **valid**. Ten jars' field takes a slip as fifteen |
| Jars: `1,5`, WebKit | `en-US`: 15, valid. `it-IT`: 1.5, refused. The recipe's table gives 1.5 and names no language for WebKit |
| Jars: `1,5`, Firefox, both languages | Refused, value empty. The table has no Firefox column |
| Back, after typing 25 kg | Weight comes back empty; jars and From come back. `autocomplete="off"` causes it: left out of the markup, 25 returns. So the script's "may have restored a value" never applies to the weight after Back |
| Kg `20.001` | Says "At most 20 kg.", not that there are three decimals. `0.001` and `-1` say "At least 0.1 kg.": the script's message replaces the pattern's |
| Kg with a leading or trailing space, `.5`, `1,`, `1,5 kg` | All refused as wrong format. The hint mentions none of these |
| From 2000, To 1000 | The form is valid |

## Where I had to guess

- **The server.** "1.5 kg added" is the server's job. A static page has none; the probe answers `/batches` itself. Nothing shows where that sentence goes.
- **The method.** The form has none, so adding a batch is a GET (`?kg=1%2C5&jars=10…`). I left it.
- **From and To.** The recipe sends the disagreement to another page, which I was not to read. Are they also optional? Empty, both are sent. Why has the weight `autocomplete="off"` and these not?

## Two readings were possible

- **Cut height.** The table offers a range for "about there". A cut height in millimetres sounds like a measure, which the table sends to a text field, and "may reach thousands" also fits it. I followed the markup.
- **"A small count"** can mean a `max` below 1000, or only an expectation about what people type. The markup takes the second; the opening paragraph reads like the first.
- **`2.000` in the kg field** is refused for its three decimals, not as a thousands mark (reasoned). "Text fields refused it" is true for two different reasons: the pattern there, digits-only in From and To.

## What surprised me

- `output` is exposed as `status`, which announces changes, beside a slider that already says its value (**read** from the accessibility tree; what a screen reader says is unknown).
- The two HTML links support what the recipe says of them ([text instead of number](https://html.spec.whatwg.org/multipage/input.html#when-number-is-not-appropriate), [range](https://html.spec.whatwg.org/multipage/input.html#range-state-(type=range))) (**read**).

## What I could not settle

- What the browser's own bubble shows: Chromium's `validationMessage` omits the `title` text, Firefox's and WebKit's include it. A screenshot would settle it.
- Whether installed browsers parse `1,5` by their language as these engines did. An emulated language is not an installed one.
- Phone keypads, installed Safari, screen readers.
