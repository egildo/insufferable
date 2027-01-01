# The brief

Two briefs: one for a writer, one for a checker. Each is for somebody who has read nothing else.

## For a writer

You write pages that the author of another design system will copy from. They have never heard of insufferable, and they came with a problem.

**Read first:** [the model page](../../docs/recipes/decimal-numbers.md), whose form you follow; your rows in [the pages](./pages.md); the card and the old recipe each row names. Then the standard or the source behind any sentence you are not sure of.

### A recipe

In this order, under these headings. Leave out a part that has nothing to say, except the three marked as owed.

| Part | What is in it |
| --- | --- |
| The title | The words somebody would search for. Under it, in italics, the same thing as a person says it, and the other names it goes by |
| The answer, in bold | And the one fact that decides. It ends within sixty words of the top of the page |
| `## Which …` | A table, when there is a choice. It names what to use instead |
| `## The HTML` (owed) | The smallest that works, whole: a page that the server sends begins with `<!doctype html>` and its `lang`, `charset` and `viewport`; a piece of a page is called a piece. Then what it does with no script and no stylesheet |
| `## What a script adds` | The script, and what happens without it |
| `## What the server does` | Code, or a table of answers |
| `## The mistake` | The wrong version, in a block that opens with ` ```html wrong `, and what it does, as seen |
| `## Tested` (owed) | A table with the rows `Tried, <day>`, `Not tried` and `To run it again, or cite it`, as in the model |
| `## With insufferable` (owed) | Three lines at most, with a link to the element's page. The kit is named nowhere else |

Use `###` inside a part when it needs it. Aim for 900 words with the code, and never pass 1,200. A page that would pass 1,000 before it is checked is probably two: leave room, because checking adds words. Say so in the report, and write the first.

**Every answer in a table has its code, or a link to it.** “Use radio buttons” with no radio buttons is where both outsiders of the pilot stopped. Ask of each row: could somebody ship this without inventing anything? Ask too what happens when the good answer is not open to them: a refusal that the person cannot mend, a choice that somebody will want to link to, a script that the page cannot have.

**One word, one thing, across the page.** A “view” was a page in one table and a passage in the next.

### A ground page

A fact that several recipes need, told once. The title, the line in italics and the answer in bold are as above; then one `##` for each fact, under the headings given below and in that order, since other pages link to them; `## Tested` comes last. Under each heading: the rule in bold, why, and the smallest sample or table that shows it. It is under the same 1,200 words.

- `what-a-form-does`: Enter presses the first button · A button says what it is · A form cannot hold a form · Hidden, read-only, disabled · What a script changes in silence · Reset comes before the change · Back puts answers in late · The server checks everything again
- `focus-and-keys`: Give the focus a next place · Disabled, unavailable or absent · A held key is many presses · Safari does not focus a clicked button · Some keys are the browser's · Words that arrive must not move the button
- `names-and-announcements`: Name it once · A hint describes, it does not name · A drawing is not an announcement · The place for news is there first · When to interrupt · A list without bullets · Never colour alone

A recipe does not tell these again. It links: `[the first button](./what-a-form-does.md#enter-presses-the-first-button)`.

### The words

- Say “you”. Short sentences, one idea each. British spelling. A paragraph is one line, never wrapped. No em dashes.
- Name who does what: the browser, the server, the person.
- Explain a technical word in a clause, the first time.
- After “do not”, show the wrong thing in an `html wrong` block, or say what to do first.
- Name a library with its major version.
- Write “need” only where there is no other way, and “lost” or “never” only for what you tried to make happen and could not.
- A number you saw goes in with its browser. A claim you read has its link beside it. What you only worked out begins with “We expect”.
- Keep the notebook of preserves: one small world of examples makes the pages easy to compare.
- Keep a sentence of the old recipe when it is good. Most of them are.
- Leave out the study: who found what, which phase, which probe, the author's other tools, “I”.

### The proof

Write one check for each page, `specs/007-recipes/probes/<page>.mjs`, after [the one on what a refused form keeps](./probes/what-a-refused-form-keeps.mjs). [`lib.mjs`](./probes/lib.mjs) gives it what it needs: the blocks as printed, a small server, and Back to a page kept alive. It runs them with `css: false`, in the three engines. Each sentence that says what happens has a line in it. While you write, `ENGINES=chromium node <check>` is quicker; finish in all three.

Then see it fail. Copy `docs/recipes` into your scratch folder, break one line of the sample there, and run `RECIPES=<the copy> node <check>`. Never break the page itself: somebody else may be reading it. A check that still passes has not looked.

What the pilot's checks got wrong at first:

- **Sending, Back, Forward and reload are real only on a server.** Use `serve`, not `page.route`.
- **Playwright's Back is not a person's Back.** It builds the page again. Ask `keptAlive` too, above all where you say that something is gone.
- **Wait for what you want, not for a time**: `settles`. The focus may arrive late in WebKit. For what must not happen, wait a fixed moment and then look, and stop a form from going first, or you will be looking at the next page.
- **`ax()` is the tool's own reading**, the same in every engine, and shows no descriptions. Chromium's own tree comes from `Accessibility.getFullAXTree`. WebKit's cannot be read: say so.
- **How a link looks is hidden from scripts** when it has been visited. Compare pictures.
- **Forced colours** can be imitated in Chromium and Firefox only.

What no check can see, such as what your server promises, is advice: say so in the row “Not tried”. When a server keeps something, write a line for everything that may arrive: nothing, something refused, the same thing twice, somebody else's.

What the 24 pages got wrong at first, each found by a checker and not by its writer:

- **Change something on the server, then reload, and go Back.** The browser puts an old answer beside a new hidden value, or an old tick on another row, by its place. Six pages had this; `autocomplete="off"` on the form is the usual cure.
- **Put the sample on a page that has things on it:** a search form in the header, a second list, a second copy of the sample, another script. A script that finds “the form” finds the wrong one.
- **Run the script against every status your own table lists,** and a page that the server has filled already.
- **Hold Enter on every button of the page,** not only on the main sample's.
- **Every “else” in a table has its code,** and the names in the form are the names the server's function reads.
- **Build from your own checklist.** One left out the pointer, and what the eye sees.
- **Where the old recipe says “do not”, keep the sentence.** Two warnings were lost, and both faults came back.

The browsers queue, so keep the check under a minute: open a page once and ask it several things.

Then run `node --test test/recipes.test.ts`, which holds the form of every page, and mend what it says about yours. Other writers are at work, so lines about their pages are not for you. Link to any page named in [the pages](./pages.md), even one not yet written, but without a heading after the `#` unless you have seen that heading: the line about its missing file goes away when it is there. Say in one clause what the reader needs now, and leave the rest to that page. Its row in the index is there already. So does the one about an element's page that does not link back, which somebody else writes.

Run only your own checks and that test. Do not build and do not commit. Touch only your own pages and checks. If the kit, the index, the model or this brief is wrong, write it in your report and go on.

### The report

For each page: what you kept, what you wrote new, what you saw that differs from the old recipe, what you could not try, where this brief made you guess, and anything that is wrong elsewhere. Thirty lines at most.

## For a checker

Somebody else wrote these pages. Your work is to make each one false, and then to mend it.

1. **Read the page as a stranger**, before its check and before the old recipe. Write down every sentence you had to read twice, every word nobody explained, and everything you would have to guess before you could ship it. Then build something from the page alone, for a small task of your own that the sample does not already do, and run it. In the pilot this found what no reading did. Keep what you built in your scratch folder.
2. **List every sentence that says what happens.** For each, find the line of the check that saw it. Where there is none, or the line would pass even if the sentence were false, write your own and run it in the three engines.
3. **Attack the samples.** Paste each into a bare page. Try a script on every kind of field the page mentions, and not only on the sample's. Press every key twice and hold it. Leave every field empty, then fill it with the wrong thing. Wherever a page holds a choice or an answer, open it afresh, reload it, and leave it and come back with Back: the three differ. Press a reset button. Send the form twice, to a server that takes a second to answer. Write a state as templates do, `aria-invalid="false"`. Take out the script, then one line of it at a time: does each line earn its place? Put two copies on one page.
4. **Ask of every state “and back again?”** Refused, then mended, then refused. Chosen, then not.
5. **Open each source the page cites** and see that it says so. Open the old recipe and see what was lost that a reader would want.
6. **Mend the page and its check.** Keep the form, the length and the voice. A mend is new text: check it as you did the rest. Prefer cutting to adding.

Finish with the page's check and `node --test test/recipes.test.ts`, both clean for your pages. Do not build, do not commit, and touch nothing but the pages and checks you were given.

Report what was false, what was missing, what you mended, what you could not settle, and what a writer should be told so that it does not happen again. Thirty lines at most.
