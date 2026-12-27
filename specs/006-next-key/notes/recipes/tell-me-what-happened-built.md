# Tell me what happened: built by a stranger

**The answer.** The echo, the message that stays, the replaced row and the history work as written for the recipe's own forms. In a page with other forms, the script takes them over: a search form stops searching and a dialog's Close stops closing.

[The page](./tell-me-what-happened-built.html) is a seed library with a search form, an add form, a list, a deposit field, a print run and a dialog. The recipe's two scripts are unchanged. [The probe](./tell-me-what-happened-built.mjs) plays the server.

## What I saw

"Observed": the probe, in Playwright's Chromium 153.0, Firefox 155.0 and WebKit 26.6.

### Where what happened differed

| The recipe says | What happened | Evidence |
| --- | --- | --- |
| `submit` is the only event used | The listener takes every `submit` on the page. Search by Enter did not navigate, sent a POST and drew an alert. The dialog's `method="dialog"` Close left it open and did the same. Adding `if (event.target.method !== 'post') return` cured both (the control) | observed |
| Saves: focus stays on Save | After a click in WebKit, focus is on `body`. After Enter, in all three, it stays in the field | observed |
| If she is already elsewhere, focus stays and the line speaks | True when she is in a field. When she is only reading further down, focus is on `body`, which counts as "here": focus moved to the new row, the page scrolled back (428 to 171 px in Chromium) and the line was silent | observed |
| (the title) Tell me what happened | A second press while one is out does nothing: no request, no words, no history line | observed |
| Gets no answer: "We do not know" | A 500 page, which is an answer, gets the same sentence | observed |
| The message goes when the trouble is over | A "drawer is full" refusal stayed after a removal made room. It goes only when the same form is sent again | observed |
| Each new sentence contains all the earlier ones said | A second print run read "22 of 12 printed. Did not print: 7, 7." Nothing resets the counts | observed |

### Where two readings were possible

- **Alert or not.** The prose says not to write `alert` when you mean *do not lose this*, and keeps interruption "only for a value in her hands". The script gives every refusal and every lost answer `role="alert"`. I kept the script. (read, in the recipe)
- **A success with no list row.** "A refusal has no row" makes `row` the sign of success. A saved deposit without one is drawn as an alert. With one, it is appended to the batch list, and the echo appears in the add form. (observed)
- **The echo "beside what she pressed".** There is one line, inside the add form. An echo for a Remove or Restore answered late appears there. (observed for Remove)
- **The callout.** "Add `class="danger"`" could mean `class="callout danger"`. Both drew alike, and a bare `role="alert"` is drawn by the kit too. (observed, Chromium, stylesheet only)

### What I had to guess

- **The script for someone else's change**, which is in another recipe. I guessed: "using the price" means focused, or differing from `defaultValue`; the quiet write sets both; the alert goes after the field's paragraph; after a choice, focus returns to the field; *Keep mine* sends nothing; a newer change replaces the alert. (reasoned)
- **Whether a saved field is emptied.** It is not: the batch name stays. (observed)
- **Where the server writes the message without script,** and what goes into `title`. Not built; the forms do post. (observed)

## What surprised me

- The smallest real surrounding, a search box, breaks the script.
- The history mixes the server's local time (`2026-12-25T17:05`) with the script's UTC (`…Z`) in `datetime`. (observed)
- The outside claims checked (ARIA, Authoring Practices, WCAG, Primer) hold. (read)

## What I could not settle

- What a screen reader says for any of this. NVDA, JAWS and VoiceOver on the page would settle it.
- The Carbon claim: its page did not yield the text to `curl`. A browser would settle it.
- Real Safari focus after a click. Playwright's WebKit is not Safari.
- Toast, paper and the kit's log: not built.
