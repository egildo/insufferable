# Card: what-i-asked-for

A reader's card of [the recipe](../../../006-next-key/recipes/what-i-asked-for.md), 1 January 2027. Line numbers are that file's.

**Question.** How do I stop an older fetch response overwriting a newer one, and what should the empty and error states say?

**Answer.** Number each request and drop answers to older ones, clear rows that answer a different question, and keep 'none' apart from 'could not load'.

**Advice.** one page as it is, reworded. One script, one decision table and no kit; it only needs its outward references cut or filled in.

## Samples

| Line | Lines of code | What | The kit | A server | Proved by |
| --- | --- | --- | --- | --- | --- |
| 14 | 36 | Search form enhanced with fetch: request counter, stale rows, timeout, redirect check, status sentences | no | yes | recipe-did-it-take-lead.mjs block 4 takes it from the .md and runs it as printed against a stub; the page loads the kit stylesheet |

## Sentences of the study

| Line | Words | Do |
| --- | --- | --- |
| 7 | A count tells, as in tabularius's fill() (read). | drop |
| 10 | The near miss is I pressed it. Did it take? | reword |
| 71 | The map sets the four side by side. | drop |
| 75 | A skeleton can hold the space, but says nothing | move to the kit |
| 75 | Empty draws every kind of nothing alike, so the app chooses the sentence. | move to the kit |
| 79 | The probe is shared with Did it take? and this is its fourth block. | drop |
| 79 | The specimen shows it with a slow answer, an empty one and a failure. | move to the evidence |
| 85 | What would change my mind is people who lose their place at that blank | reword |

## General facts

| Line | Fact | Standing |
| --- | --- | --- |
| 7 | Count requests and ignore any answer that is not to the newest; aborting spares the server but the comparison protects the reader. | observed |
| 8 | Old rows may stay only if they answer the same question, with words saying they are from before; otherwise clear them at once. | reasoned |
| 55 | Serving the fragment and the whole page at one address risks the browser restoring the bare fragment as the page. | reasoned |
| 67 | 'No batches yet' and 'we could not load them' must never share a sentence: the wrong one tells people their work is gone. | reasoned |
| 69 | A 200 may be a redirected sign-in page; check response.redirected before inserting HTML. | observed |

## Said elsewhere

- src/components/empty.md:14-21 four kinds of nothing, with sentences: agrees
- src/components/empty.md:28 write the words into a status that was there from the start: agrees
- src/components/skeleton.md:16-17 the sentence says it, and skeletons go on failure: agrees
- src/components/skeleton.md:19 leave the status empty in HTML: agrees

## Missing for a stranger

- What /picked/rows returns: escaped HTML from a trusted server, since it is put in with innerHTML
- Support for AbortSignal.timeout
- The four kinds of nothing in the page itself, not by a link to the map
- The stale-answer case is tried with delays only; say it is independent of the server

## No longer true of the kit

Nothing found.
