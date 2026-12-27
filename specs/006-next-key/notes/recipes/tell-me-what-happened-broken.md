# Tell me what happened: trying to break it

[The recipe](../../recipes/tell-me-what-happened.md), [the probe](../../probes/recipe-tell-me-what-happened-break.mjs). Playwright's Chromium 153.0.8010.12, Firefox 155.0, WebKit 26.6.

## The answer

It breaks. The weightiest assumption is that the script's one `submit` listener can treat every submit on the page as its own to send. The recipe says an app may cancel the event; cancel Remove and the batch is removed anyway.

## What I saw

All **observed**, the same in the three engines, on the printed pages. "Keyboard" means only key presses; the other rows change the page.

| Break | How | What happened |
| --- | --- | --- |
| The app cancels `submit` on the Remove form | an app's own listener | Request sent, row replaced by "Removed: …". The script never reads `defaultPrevented` |
| A dialog with `<form method="dialog">` | added content | Close does not close. The page is POSTed, and she is told "We do not know whether this was done" |
| A search form, `method` get | added content | POSTed |
| "Save and print" beside Save, with `name` and `formaction` | added content | Posted to `/batches`, without the button's name: `FormData` and `form.action` ignore it |
| Remove, then Save, then Restore before the first answer | keyboard | One request. The other two vanish: no message, no history line. The one `waiting` flag covers the whole page |
| The server does not answer | keyboard, 10 s held | No line, no alert, no history, and Save is dead. "We do not know" covers a dropped connection, not a silent one |
| Refusal as `{"error": "Forbidden"}`, status 403 | server | The alert and the history both say "undefined" |
| A field named `action` | added content | Posted to `/[object HTMLInputElement]` (the field hides `form.action`) |
| The batches become a table | changed content | The new row is added and the old one stays: `closest('li')` finds nothing |
| Label 7 printed again, successfully | the app calls `answered(7, true)` | "12 of 12 printed. Did not print: 7." |

These did not break:

- an 86-character name, right to left, 320 px: focus lands on the sentence, no sideways scroll, the line stays silent;
- a batch with its own list of jars: only the jar's row is replaced;
- pressing the same button twice (the lead probe already had it).

**The repair, tried.** One line before `preventDefault` mends the first three, shown for the cancelled submit and the dialog:

```js
if (event.defaultPrevented || event.target.getAttribute('method') !== 'post') return
```

**Reasoned**, not tried: `new FormData(form, event.submitter)` plus honouring `formaction`; a guard per form, not per page; `signal: AbortSignal.timeout(…)` on the fetch; treat an answer with no `said` as no answer. "What the page may change" should say that the rows must be list items, and that "two changes break the recipe" is not the full count.

**Links.** All **read**, fetched with `curl`.

- [ARIA, alert](https://www.w3.org/TR/wai-aria-1.2/#alert): says what the recipe says, authors *should not* require closing.
- [APG, alert](https://www.w3.org/WAI/ARIA/apg/patterns/alert/): advises against vanishing alerts, as said. Its remark on page load is about alerts only; the recipe says "a message", which includes status lines.
- [Primer](https://primer.style/accessibility/toasts/): toasts "not recommended for use". As said.
- [Carbon](https://carbondesignsystem.com/components/notification/usage/#toast): toasts persist by default, may time out, and should then be reachable elsewhere. As said.
- ARIA [`aria-atomic`](https://www.w3.org/TR/wai-aria-1.2/#aria-atomic) and [`aria-live`](https://www.w3.org/TR/wai-aria-1.2/#aria-live): both are *may*, for the screen reader. "Lets" is fair.

## What surprised me

- The dialog break comes from following the recipe's own section on dialogs with the platform's own closing form.
- The twelve-label sentence obeys the rule "contain all that the earlier ones said" and so contradicts itself after a reprint. The rule needs "or has been put right".

## What I could not settle

- What a screen reader says in any of this.
- How long an installed browser waits before giving up on a silent server.
