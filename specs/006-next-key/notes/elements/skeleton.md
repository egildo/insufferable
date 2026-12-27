# Skeleton

## The answer

The skeleton earns a narrow place: it holds the page stiller than a sentence, but says nothing, so a sentence must stand anyway. The document covers only success, so it needs repair; the sheet also fails in forced colours and in a table of nothing but skeletons. The plainest case for not using one: a card whose words you cannot predict. With lines twice as long at 320 px the skeletons still moved the page 97 px.

## What I saw

[element-skeleton.mjs](../../probes/element-skeleton.mjs), Playwright's Chromium 153, Firefox 155 and WebKit 26.6.

**Observed**, the same in all three: how far the paragraph under the card moves, in px. Minus is upward.

| Width, content | Skeletons | Sentence alone | Empty card | Sentence and skeletons |
| --- | --- | --- | --- | --- |
| 600, heading and two lines | 0 | 65 | 89 | -32 |
| 600, same, words twice as long | 24 | 89 | 113 | -8 |
| 600, circle and two lines, to an avatar | 0 | 74 | 98 | -32 |
| 600, same, twice as long | 24 | 98 | 122 | -8 |
| 320, heading and two lines | 24 | 89 | 113 | -8 |
| 320, same, twice as long | 97 | 162 | 186 | 65 |
| 320, circle and two lines | 24 | 98 | 122 | -8 |
| 320, same, twice as long | 72 | 146 | 170 | 40 |

- **Observed.** The promise holds for one line per bar and fails on wrapping. A sentence alone always moved more. A sentence inside the card that leaves with the bars spoils the zero.
- **Observed.** A failure written in place of the skeletons shows its words and Try again whether `aria-busy` is `true`, `false` or removed. Chromium's own tree keeps both in all three, and marks the article busy only while `true`. The other engines' trees were not read.
- **Observed.** With the failure written elsewhere, the bars go on pulsing. Nothing says that work has stopped.
- **Read.** The document only says the app takes the state off "when the content is there" ([skeleton.md](../../../../src/components/skeleton.md)). No failure or sentence; `dev/skeleton.html` shows success only.
- **Read.** [aria-busy](https://www.w3.org/TR/wai-aria-1.2/#aria-busy): assistive technology *may* ignore changes inside a busy element and process them together when it turns false. Neither *must* nor *should*.
- **Reasoned, not heard.** So a failure written into a region left busy may never be spoken. A `role="status"` sentence inside the busy article may be held back until the wait is over. Outside it is safe. **Observed:** Chromium's status node is polite and atomic in both places; only its ancestor differs.
- **Observed.** While loading, the dev page's region has no name: `aria-labelledby="who"` points at nothing. Loaded, it is "Paola Esempio".
- **Observed.** With no script, skeletons leave no words. An empty card where a script would have drawn them leaves none either. A "Reading" sentence in the HTML stays, and is then untrue (**reasoned**).
- **Observed, Chromium and Firefox, emulated.** In forced colours a card of skeletons is the same picture as with its bars hidden. With a trial `border: 1px solid transparent` they show, as outlines of the whole line box, like empty fields. The box keeps `1lh`; the painted bar shrinks from 16 to 14 px in normal colours too.
- **Observed.** With less motion nothing runs; otherwise three animations. A skeleton takes no focus. When the replaced region held the button that asked, focus falls to `body`; the next Tab went to the button after the card.
- **Observed.** `span` works in `p`, `li` and a heading. `div` in `p` breaks the HTML: the paragraph closes early. `<p class="skeleton">` gets no look, height 0. In a table of only skeletons each bar is 0 px wide; beside heading cells it takes their width.

## What surprised me

- `aria-busy` left on hid nothing in Chromium's tree. The risk is only what the specification permits.
- The lesser answer is much worse for stillness. A sentence in a place that stays after loading might not cost the zero; not tried.
- Forced colours makes the skeleton vanish entirely. With a sentence beside it the wait is still told, so little is lost (**reasoned**).

## What I could not settle

- What a screen reader says for a busy region or a status inside one. VoiceOver would settle it.
- Whether a real Windows contrast theme behaves as the emulation does.
