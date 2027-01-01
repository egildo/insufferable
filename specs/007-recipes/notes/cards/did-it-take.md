# Card: did-it-take

A reader's card of [the recipe](../../../006-next-key/recipes/did-it-take.md), 1 January 2027. Line numbers are that file's.

**Question.** How do I stop a form being submitted twice, and what do I tell the user when I don't know whether it saved?

**Answer.** Guard the press with one flag in submit, give every addition a server-checked key because the network can repeat a post, and say 'not added' only when the server said so, otherwise 'we could not tell'.

**Advice.** split: a short page and a longer one. 'Why is this grey?' and the words-for-each-state table stand alone; the key protocol with its server table and wire evidence is the longer page.

## Samples

| Line | Lines of code | What | The kit | A server | Proved by |
| --- | --- | --- | --- | --- | --- |
| 15 | 58 | A form with an idempotency key, a waiting flag, a fetch with a timeout, a status that becomes an alert, and a toggle button | no | yes | recipe-did-it-take-lead.mjs takes the block from the .md and serves it with its own server; I found no kit file loaded for it. recipe-did-it-take-break.mjs also reads it. Not rerun by me. |
| 149 | 12 | An aria-disabled button that stays reachable, with its reason in view | no | no | recipe-did-it-take-lead.mjs (extracts the block holding id="send"; no kit) |

## Sentences of the study

| Line | Words | Do |
| --- | --- | --- |
| 50 | // the kit draws a ring for this. Nothing else depends on it | reword |
| 105 | double-clicks, and the answer comes between the clicks | keep |
| 115 | aria-busy and aria-disabled stop nothing (observed), linked to a working note | move to the evidence |
| 131 | Giving up in the page does not stop the server (observed), linked to a working note | move to the evidence |
| 133 | Practical-pig shows the third row used for the fourth. | drop |
| 135 | Practical-pig's asks the server to stop the work, which is a second request. | reword |
| 135 | so the code above has none | keep |
| 164 | the kit's stylesheet does, and a page without it needs a rule for [aria-disabled="true"] | reword |
| 168 | Link its stylesheet and the markup above needs no change. The kit draws the ring and keeps the button's width. | move to the kit |
| 170 | Write type="button" on a chip's button, and on the buttons of a toolbar, the tabs and a sortable column | move to the kit |
| 171 | on a solid button the ring's arc fades to 1.06:1 in light (observed) | move to the kit |
| 172 | Put a busy button's words in a span. | move to the kit |
| 188 | This page's code, as printed, ran against a server that keeps its half | move to the evidence |
| 188 | A second probe repeats the breaks a stranger found in the first version of this code | move to the evidence |
| 188 | The specimen shows the same moments with an imitation server, and has its own probe. | move to the evidence |
| 199 | I put it in a field, because a form without script can send no header. | reword |
| 203 | Run SERVE=1 node recipe-did-it-take-wire.mjs in probes, open the address it prints | move to the evidence |
| 210 | I recommend type="button" on every button that does not send, a key in every form that adds something | reword |
| 212 | For a tool on one machine, where adding twice is seen at once and easily undone | keep |
| 214 | What would change my mind is an app whose additions can each be recognised without one | reword |

## General facts

| Line | Fact | Standing |
| --- | --- | --- |
| 9 | An addition needs a key; a request that names the resulting state rather than the step can safely arrive twice. | reasoned |
| 75 | new FormData(form, submitter) includes the pressed button's name and value. | stated bare |
| 78 | Firefox can restore a used hidden value after reload unless the field has autocomplete="off". | observed |
| 115 | Set the double-press guard in submit: disabling the button drops focus, and disabling too early loses the button's name from the data. | observed |
| 115 | aria-busy and aria-disabled do not stop a click or a submission. | observed |
| 119 | Serving a keyed form with Cache-Control: no-store gives Back a fresh key and can create a duplicate; private, no-cache avoided it in Chromium and Firefox. | observed |
| 131 | Aborting a fetch does not stop the server's work. | observed |
| 181 | URLSearchParams drops a chosen file; send the FormData with multipart encoding. | observed |
| 182 | U+2068 and U+2069 around a right-to-left name keep the figures that follow on the correct side. | observed |
| 193 | After a connection closes with no answer, Chromium, Firefox and WebKit can resend one POST by themselves (Firefox ten times in this test, Playwright builds over HTTP/1.1). | observed |
| 197 | HTTP says a client should not automatically retry a non-idempotent request unless it knows it is safe, but some do. | read, with a source |
| 199 | An Idempotency-Key header is an Internet-Draft, not a standard. | read, with a source |

## Said elsewhere

- manual.md:109 aria-busy region and a sentence saying what is waited for: agrees in spirit, about skeletons
- src/components/button.md:63 busy button, aria-busy stops no click, do not add aria-disabled: agrees
- src/components/button.md:68 aria-disabled button still sends click: agrees
- src/components/button.md:10 type=button: agrees
- src/components/table.md:71 write type=button on sort buttons yourself: agrees
- src/components/tabs.md:21 and chips.md:36 type=button: agree
- I found nothing on idempotency keys or double submission in manual.md, guide.md or specs.md

## Missing for a stranger

- A runnable server, or the JSON contract in one place: status codes, words, key, field
- How a key is generated
- The list of breaks refers to 'Added once' and 'Not added yet' messages that exist only in the server table
- That /batches and the other addresses are stand-ins
- CSS for the busy and unavailable states without the kit

## No longer true of the kit

Nothing found.
