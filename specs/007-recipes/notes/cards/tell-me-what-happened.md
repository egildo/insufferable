# Card: tell-me-what-happened

A reader's card of [the recipe](../../../006-next-key/recipes/tell-me-what-happened.md), 1 January 2027. Line numbers are that file's.

**Question.** Where should a success or error message appear, how long should it stay, and should it be role=status or role=alert?

**Answer.** Decide by what the person loses if she misses it: a short status beside the button, a message that stays until its reason ends, an alert only when her next act depends on it, and a non-live history for later.

**Advice.** split: a short page and a longer one. The what-is-lost table with status versus alert is a strong short page; the full script, the print log, toast comparison and conflict notice are separate depth.

## Samples

| Line | Lines of code | What | The kit | A server | Proved by |
| --- | --- | --- | --- | --- | --- |
| 28 | 90 | A notebook page with echo line, staying alert and history, progressively enhanced | no | yes | recipe-tell-me-what-happened-lead.mjs (takes the block from the .md, states 'without the kit'); also -break.mjs. Not rerun by me. |
| 154 | 1 | The hidden key input | no | yes | recipe-tell-me-what-happened-lead.mjs (splices it into the first page) |
| 160 | 18 | Three script changes that add the key | no | yes | recipe-tell-me-what-happened-lead.mjs (splits the block by its numbered comments and splices it in) |
| 189 | 5 | The notice that someone else changed a value | no | no | recipe-tell-me-what-happened-lead.mjs (with the script part borrowed from let-me-have-it-back.md; no kit) |
| 209 | 22 | A changing sentence and a scrolling log that follows its end | no | no | recipe-tell-me-what-happened-lead.mjs (one edit: exposes answered on window; no kit); also -break.mjs |

## Sentences of the study

| Line | Words | Do |
| --- | --- | --- |
| 14 | so does “we could not tell”, since the next act rests on them (ruled). | drop |
| 14 | Hearing that a screen reader always says a status in time would reopen it. | move to the evidence |
| 22 | “Click where it goes; Esc leaves it where it is” tells her how to go on. | reword |
| 127 | When we gave the specimen's history role="log", each save changed two live regions instead of one (observed). | reword |
| 133 | If removed things go to a list of their own instead, as in the specimen | reword |
| 238 | We compared it with the line, for a save (observed) | reword |
| 253 | The message that stays is a callout: add class="danger" or class="warn" | move to the kit |
| 253 | It has no buttons, and the kit does not print it. | move to the kit |
| 257 | An app that cancels submit on a form keeps that form for itself. | keep |
| 263 | We tried the question on messages written for other purposes | move to the evidence |
| 263 | Practical-pig, when counted, had 65 places that put a message in the corner for six seconds. | move to the evidence |
| 265 | These ran in Playwright's Chromium 153, Firefox 155 and WebKit 26.6 | move to the evidence |
| 267 | the two scripts above, taken from this page, without the kit | move to the evidence |
| 268 | the changes by which strangers broke them, on the first version, where they still break it | drop |
| 269 | the specimen, with the kit, a dialog, paper, no script and a window of 320 by 256 | move to the evidence |
| 272 | NVDA, JAWS and VoiceOver on these pages would settle it. | reword |
| 278 | Three things would change my mind. | move to the evidence |

## General facts

| Line | Fact | Standing |
| --- | --- | --- |
| 12 | ARIA asks authors to use assertive live regions only when interruption is imperative. | read, with a source |
| 18 | role=status and role=alert set how urgently something is announced, not how long it stays. | stated bare |
| 121 | Put an empty live region in the page from the start; an alert is the usual exception and is added with its words. | read, with a source |
| 123 | A delegated submit listener that takes every form also captures searches and dialog close forms. | observed |
| 129 | ARIA says authors should not require users to close an alert. | read, with a source |
| 133 | Screen readers do not currently announce an alert already present when the page loads. | read, with a source |
| 201 | A modal dialog makes outside content inert, so a message outside it takes no click or focus. | observed |
| 234 | role=log on an ol removes the list from Chromium's accessibility tree; put it on a wrapper. | observed |
| 234 | A scrolling box needs tabindex="0" to be reachable by keyboard in WebKit. | observed |
| 247 | WCAG does not see a time limit in a message that leaves if the same words stay available elsewhere; if it holds the only copy or only Undo, the timing rule applies. | reasoned |
| 249 | The Authoring Practices advise against alerts that disappear. | read, with a source |

## Said elsewhere

- manual.md:107 note, alert, toast and an empty status region from the start: agrees
- manual.md:126 status in the page empty from the start: agrees
- src/components/callout.md:35-45 alert added with its words, stays beside subject, leaves when reason ends: agrees
- src/components/toast.md:11-13 toast may be missed, no failure, nothing to press: agrees
- src/components/log.md:19-21 log not live, role on the box: agrees
- src/components/log.md:27 follow-the-end script: differs; the element page's is longer (reader going up before the scroll event, overflow anchor, ResizeObserver), the recipe's is simpler
- src/components/status.md:11 a mark announces nothing: agrees
- src/components/dialog.md (alertdialog) does not cover news inside a dialog; toast.md says a dialog's toast goes inside it: agrees with the recipe

## Missing for a stranger

- The server's half: what row contains and that it is trusted HTML inserted with insertAdjacentHTML (a safety note is needed)
- The CSS for the message and log without the kit
- The toast measurements rest on the study's own candidate toast; I did not check they hold for the kit's toast as rebuilt
- The notice sample is inert without the script in another recipe, which the page must carry itself

## No longer true of the kit

- tell-me-what-happened.md:253 says each history line is a time, a status mark and the words; log.md:14 says a line that only records something has no mark (the recipe's own example is such a line).
