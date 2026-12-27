# Who holds the words?

## The answer

No candidate passes every test. Sentences written in the HTML and shown by CSS come close with no script, at one sentence a field; a sentence for each fault goes stale in WebKit. Any words that appear when a field is left can cost the next press.

## What I saw

Observed, Chromium 153, Firefox 155 and WebKit 26.6 under Playwright: [main probe](../../probes/recipe-refused-and-corrected-who-speaks.mjs), with [repair](../../probes/recipe-refused-and-corrected-who-speaks-closer.mjs), [WebKit](../../probes/recipe-refused-and-corrected-who-speaks-stale.mjs) and [bubble](../../probes/recipe-refused-and-corrected-who-speaks-bubble.mjs) probes. The markup is inside them. A bubble was photographed in Chromium only.

| | Browser alone | Red hint | Words in HTML | Bubble and script | Bubble cancelled |
| --- | --- | --- | --- | --- | --- |
| Cost | none | 1 CSS line | 5 CSS rules; 3 sentences (6 per fault) | about 28 script lines | 30 lines; up to 8 sentences |
| Focus, first and second refusal | first refused | same | same | same | same |
| First field's words, at once and at 10 s | bubble | bubble | stay | stay | stay |
| Third field's words | none | none | stay | stay | stay |
| After one letter | gone | gone | name's go; email's change (per fault) | same | same |
| 25, 1.5, 0, empty | hint unchanged | hint unchanged, red | says which (per fault) | says which | says which |
| Go on repair | - | colour goes | yes; WebKit keeps the range sentence | yes | yes |
| Wrong again | - | returns | returns | on leaving, not always | same |
| Press on Cancel arrives | yes | yes | top and middle lost | lost | as 4 (reasoned) |

- **Wrong again (4, 5).** Repair and break again without leaving, and no `change` fires. The message stays away.
- **Naive hiding (Chromium tree).** A referenced sentence under `display: none` or `visibility: hidden` describes the field before, during and after. Unreferenced, it never does. Spans hidden inside a wrapper that is always rendered describe only while shown.
- **WebKit.** After 25 becomes 5 the `:out-of-range` sentence stays, though `matches()` is false. `:has` and sibling selectors alike.
- **Bad input (`1e`).** CSS has no selector for it: candidate 3 says "Count whole crates". The one-line `data-` lookup says "Say how many crates", because `valueMissing` comes first. It must test `badInput` first.
- **Script absent.** 4 and 5 are then the browser alone (reasoned).
- **Script throws.** In 4, the other fields still get words. In 5, cancelling after writing is safe: an unwritten field keeps its bubble. If only the third throws, focus jumps to it past the refused name. Control: cancelling first, then throwing everywhere, leaves no words, no bubble and no focus on a field.
- **Language.** With `lang="it"`, contexts `en-US` and `it-IT`, and `LANG=it_IT`, `validationMessage` stayed English. It followed neither page nor context.
- **Page's own words.** `for (const f in field.validity) if (field.validity[f] && field.dataset[f]) return field.dataset[f]`, then fall back to `validationMessage`. It worked in all three.
- **The lost press.** Wrong email, then mouse down and up on Cancel below. Messages shift it 20 to 43 px; it is 34 px tall. Written only on submission: every press arrives. A kept one-line slot: arrives in Firefox and WebKit, fails in Chromium, where the message wraps.
- **320 px, 200% text.** Firefox and WebKit kept field and words in view. In Chromium, with the refused field below the fold, candidates 3 and 4 left it at the bottom edge and the words outside. Candidate 5, focusing by script, showed both. No on-screen keyboard was tested.

## What surprised me

- Candidate 3 almost does it. One sentence a field needs no script and behaved in all three.
- The press did not arrive safely.
- The headless Chromium bubble was still there after 30 s. [The map](../../map/answers.md#who-says-no-and-do-the-words-stay) says it "was gone within nine seconds"; the [earlier note](../map/answers-refused-and-corrected.md) reports nine seconds as how long it lasted. The map's sentence looks wrong.
- An empty refused field is not `invalid` in Chromium's tree, with or without words. CSS cannot set `aria-invalid`.

## What I could not settle

- What VoiceOver and NVDA read, for the bubble or a description that appears under focus.
- The language of messages in a browser installed in Italian. Playwright could not show it.
- How long installed browsers keep the bubble.
- Whether installed Safari has the stale WebKit style.
