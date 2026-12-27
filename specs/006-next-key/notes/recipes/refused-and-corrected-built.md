# A stranger builds "It said no. Let me see why, and fix it"

## The answer

The printed code works as copied, inside an article with a list and a second form: it marks, explains, clears, survives Clear and handles the server's refusal in three engines. The reason does not stand where the recipe says, "under its question, after the hint": without the kit it sits beside the field, and with the kit it still runs on from the hint and from the radio buttons. An app that sends by `fetch` has to guess how to reach `refuse`.

## What I saw

The [page](./refused-and-corrected-built.html) is the recipe's two blocks of HTML and script, unchanged, plus the surroundings. The [probe](./refused-and-corrected-built.mjs) ran in Playwright's Chromium 153.0, Firefox 155.0 and WebKit 26.6. Its control, the page without the second script, shows no words.

Where what happened differs from the recipe:

| Recipe says | What happened | Word |
| --- | --- | --- |
| The reason stands under its question | No kit: all five sit on the same line as their field. With `dist/insufferable.css`: four go under, the radio buttons' stays beside "Jam" | observed |
| After the hint | It does come after, on the same line with no space: "from 1 to 8.Say how many crates." | observed, screenshot in Chromium |
| Typing 1.5 over 25 changes "at most 8" to "whole crates" | The words and mark vanish at "1", stay away at "1." and return at "1.5". WebKit instead shows "Write the number in figures." at "1." | observed |
| Turns the edge red, with the kit | True with the kit. Without it the edge stays grey, though the first half is meant to work without the kit and only this line says otherwise | observed |

The rest of the interaction table and the server paragraph held: Add marks and focuses, leaving a field adds no words, repairing the first date clears the second, Clear drops the browser's reasons and brings back the server's.

The outside pages bear out what the recipe says of them (read).

Where I had to guess, or could read two ways:

- **The `fetch` app.** "Put the script in a module and export that function." `refuse` is inside a block, where `export` is a syntax error (observed with `node --check`). I would remove the braces, but the recipe does not say so.
- **`refuse(field, words)` for radio buttons.** "Field" reads as the radio. Passing one writes the words between "Baked" and "Jam" and marks the single radio, which the recipe warns against (observed). It wants the `fieldset`.
- **A server's refusal of radio buttons.** No markup is printed. I put `aria-invalid` and `aria-describedby` on the `fieldset` and the `.why` inside it, and it worked (observed).
- **The server's markup.** It adds a hint under Name that the first document lacks, and drops the `<p>`.
- **How to lay out the reason.** The only style given is a colour. Whether the writer of the page or the kit puts it on its own line is not said.
- **The kit.** "With the kit" does not say what to include. I linked `dist/insufferable.css`.

## What surprised me

- **Asking is refusing.** `form.checkValidity()`, which an app might call only to enable a button or save a draft, wrote five reasons (observed). The reader has been refused nothing.
- **Clear leaves the date rule's message on an emptied Cook by** (observed). The next click removes it. An app calling `requestSubmit()` straight after a reset would be told the dates are crossed when the field is empty (reasoned, and the recipe already says to run the rule first).
- **"Serves every form" means the search box too**: an empty Find gets a lasting reason (observed).
- **A refused name emptied shows nothing** until the next Add, then "Please fill out this field." (observed). The table's "makes it wrong again" row does not cover a question only the server has refused.

## What I could not settle

- Whether a screen reader or a person reads the run-together hint and reason as two sentences. The tree order was not rechecked.
- The bubble's covering, screen readers, a phone's keyboard, installed browsers: not tried.
- A reload or Back with a corrected name: not rerun.
