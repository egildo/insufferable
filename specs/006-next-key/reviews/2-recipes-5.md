# Review: Tell me what happened, and Did it take?

Read against [the exit conditions](../../../docs/next/1-recipes.md) and [What good looks like](../orchestration.md#what-good-looks-like): [Tell me what happened, for as long as it matters](../recipes/tell-me-what-happened.md) and [I pressed it. Did it take?](../recipes/did-it-take.md), with their specimens.

## Verdict

Both choices are clear, and a reader can make them without the kit. The printed code does what its probes say. It fails in places the probes do not visit: when the answer is lost and the person does what the page tells her, and when the notebook's code stands inside another list. The two recipes also give the same refusal two different voices, and neither page says so. Four repairs are needed before the recipes are built from.

What I call *observed* below ran the printed code, taken from the recipe files, in Playwright's Chromium 153, Firefox 155 and WebKit 26.6. The three agreed unless I say otherwise. My probe was a throwaway, so each finding gives the steps.

## Sound, leave alone

- The question “what does she lose if she never sees it?”, the four homes, and the near miss between “Saved” and “Removed”.
- The key that a yes uses up and that changes when she writes again. The server's table, and leaving the button out of the comparison.
- The listener that takes only its own forms. One wait for each form. The log that follows its end by 2 px.
- I ran again the lead and specimen probes of both recipes, the probe of the live log, and the break probe of Did it take? Nothing failed. Their controls come out the other way.
- `Cache-Control: no-store` with Back and no script made two batches in Chromium and Firefox in my own run too, and one without the header.
- The sources I opened say what the recipes say: ARIA 1.2 on closing an alert and on clearing what waits, the ARIA draft on the empty region, the Understanding page for time limits, the alert pattern, Primer, Carbon, GOV.UK on disabled buttons, RFC 9110 section 9.2.2, the `Idempotency-Key` draft, and Firefox's limit of ten.
- The link checker finds nothing broken in either recipe.

## Must

### “Look in the list” sends her to a list that cannot know

*Where:* Tell me what happened, *The document*, the sentence in `ask()`; the same advice in Did it take?, *The words for each state*, row “Not known”.

When the answer is lost, the page says “We could not tell whether this was done. Look in the list before doing it again.” The list on that page changes only when an answer arrives. So the batch is missing from it even when the server has saved it. She looks, does not find it, and saves it again.

*Observed.* The server saves, then drops the connection. The sentence appears, the server has one batch, and the list does not show it. Save pressed again: the server has two. The lead probe checks the sentence and never the list.

*Repair:* “Reload the page and look in the list before doing it again.” Or read the list again before speaking. Did it take? says that a list beside the form goes stale at each yes. Add: and whenever the page could not tell.

### Inside another list, a save deletes the form

*Where:* Tell me what happened, *The document*, `const old = form.closest('li, tr')`; *What the page may change*.

The nearest `li` or `tr` need not be a row of the batches. If the notebook stands in an item of a list of notebooks, Save finds that outer item and replaces it with the new batch. The form, the list and the history go with it.

*Observed.* I wrapped the page's content in `<ul><li>…</li></ul>` and saved. All that was left in the outer list was “Membrillo, Remove Membrillo”. With the Save form alone in a table cell, the form vanished too.

*Repair, tried in the three engines:* `const old = batches.contains(form) && form.closest('li, tr')`. The form and the history stay, and the batch is added.

### After a lost answer, “Press again” can lose the first batch

*Where:* Did it take?, *The document*, the first value of `words`; *What happens*, the rows “types Medlar while it waits” and “hears nothing”.

The recipe treats these two rows apart. Together they fail. She adds Quince, 9 kg and types Medlar while she waits. The request never reaches the server. The page says “We could not tell whether Quince, 9 kg was added. Press again: it will not be added twice.” But the form now holds Medlar. She presses, and reads “Added: Medlar, 2 kg.” The quince was never added, and the sentence that doubted it is gone.

*Observed.* The server closed the connection before keeping anything. After the second press it held Medlar only. If the first request did arrive, the 409 catches the case. The specimen makes the same promise, “Saving it again is safe” (read in its code).

*Repair:* promise only what the form still holds. If the outcome is unknown and `typed` is true, say: “We could not tell whether Quince, 9 kg was added. The form now holds something else. Look in the list before you send that.” I tried that condition: the new words came when she had typed, the old ones when she had not. The list must be fresh, as above.

### The same refusal has two voices, and neither page says so

*Where:* Tell me what happened, the opening table and “A refusal interrupts”; Did it take?, *The document*, where the refusal and “We could not tell” go into `<p id="said" role="status">`.

One recipe gives a refusal, and an unknown outcome, `role="alert"`, with a message that stays under the form. The other puts both in the status line. Each links to the other as the authority: Did it take? says that where the news goes “is in Tell me what happened”. A builder who follows both must choose without being told that there is a choice. [Put me back where I was](../recipes/put-me-back.md) also speaks its unconfirmed removal in a status. [It said no](../recipes/refused-and-corrected.md) sends the reader to Did it take? for the words “nothing was saved”.

The leads know this, and ask the author in their notes. The recipes themselves are silent.

*Repair:* one sentence in each now: “The two recipes differ here until the author rules”, with the fact that would decide. After the ruling, one markup in both.

## Should

### ARIA's own caution about interrupting is missing

*Where:* Tell me what happened, “Interrupting is a matter of voice”, and *The recommendation*.

[ARIA 1.2 on `aria-live`](https://www.w3.org/TR/wai-aria-1.2/#aria-live) says authors *should not* use the assertive value unless the interruption is imperative, because it may disorient people or make them abandon the task (read). An alert is assertive by default. The recipe links this very section, but only for the clearing of waiting messages. It is the strongest source against making every refusal an alert, and the author needs it for the ruling.

*Repair:* cite it beside “A refusal interrupts”, say why the recipe thinks a refusal qualifies, and name the price in the recommendation.

### After a save, the test for “she is using it” is wrong

*Where:* Tell me what happened, *Someone else's change*.

She is using the field “if its `value` differs from its `defaultValue`”. A save sent by script leaves the two different for good, and the recipe says that the field keeps its words. From then on every change by someone else interrupts her over a field she has finished with.

*Observed* on the printed page, after a save, with the focus on the button: the test says she is using it. With `defaultValue` set to the saved value it says she is not. The specimen does set it; the recipe does not mention it. Rows that the server sends again are not affected (reasoned).

*Repair:* add “After a save, write the saved value to `defaultValue` too.”

### The message about someone else's change does not fit the script it is sent to

*Where:* Tell me what happened, *Someone else's change*; [Take it away](../recipes/let-me-have-it-back.md#the-document).

The link promises what the two buttons do. The script there looks for `id="other"`, a `<data>` element, `data-swap` and `data-done`. The markup here has none of them, so that script stops on its first line about the notice (read in both; not run). It also reads the notice once, when the page loads, while this message arrives later.

*Repair:* print the same attributes here, and say in one sentence that the script must run when the notice arrives.

### A page without `lang` saves and says nothing

*Where:* Tell me what happened, *The document*, `record()`.

`toLocaleString` receives `document.documentElement.lang`. When that is empty it throws, before the line, the alert or the row is written.

*Observed.* With `<html>` in place of `<html lang="en">`, the server had the batch, and the page showed no line and no row. The same page with `lang` worked.

*Repair:* `document.documentElement.lang || undefined`. Better, call `record` last, so that a fault in the history cannot silence the news.

### In a dialog, the echo goes behind it

*Where:* Tell me what happened, *News while a dialog is open*, and the script's `line`.

The script accepts a form in a modal dialog if it posts to `/batches`, a likely place for “Add a batch”. The alert then appears inside, after the form. The echo goes to `#line`, outside.

*Observed.* After the save the dialog was still open, and the filled line was not in it. The recipe itself says that what is outside a modal is inert. That nobody hears it is reasoned.

*Repair:* say that a form in a dialog needs a line of its own there, and let the script use the status nearest to the form.

### A used key can come back with the page

*Where:* Did it take?, “A key is used up by a yes”, and *What breaks it*.

The next key lives only in the script's memory. The used one is in a hidden field, which a browser may restore.

*Observed*, with script. She adds Quince, then Medlar.

- Firefox, after a reload: the field still holds Medlar's key. A second, equal crate of Medlar, freshly written, gets “Added once… write it again”, and is not added. A different batch is refused with “Not added yet”.
- Away and Back, without a cache header: in all three engines a different batch met the same refusal. Chromium brought back the page's first key.

Nothing is lost if she reads the sentence, but it is untrue: she did write it again.

*Repair:* `autocomplete="off"` on the key. It cured the reload in Firefox and Back in WebKit. It did not cure Back in Chromium and Firefox, so add a line under *What breaks it*.

### A sign-in page can be shown as Ada's batches

*Where:* Did it take?, *The old answer*.

When a session has ended, many servers redirect to a sign-in page, which answers 200. `answer.ok` is then true.

*Observed.* The page said “Ada's batches, as of now.” above a sign-in form.

*Repair, tried in the three engines:* `if (answer.ok && !answer.redirected)`. It then says that it could not load them.

### The breaks of Tell me what happened can no longer be shown

*Where:* `probes/recipe-tell-me-what-happened-break.mjs`; the recipe's “A listener that took every `submit` posted the search and left the dialog open (observed)”.

The probe expects the faults of a text that no longer exists. It now fails 36 times and exits with 1, so it reads as a broken recipe, and the observed claim cannot be repeated.

*Repair:* do as the break probe of Did it take? does. Rebuild the old listener by putting its lines back, and run each case on both versions.

## Could

- **Did it take?, *The proof*.** The two batches made by `no-store` are only printed by the lead probe, never judged. Add an `expect` for Chromium and Firefox.
- **Did it take?, *The proof*.** Chromium “repeats only on a connection that was already open” is true of a dropped HTTP/1.1 connection. [The same file](https://github.com/chromium/chromium/blob/main/net/http/http_network_transaction.cc) also repeats after some HTTP/2 and QUIC failures without that test (read). Say “for a dropped HTTP/1.1 connection”.
- **Did it take?, no-store.** The recipe says which header to avoid and none to send. Without script, `private, no-cache` gave one batch after Back in Chromium and Firefox (observed). `private` also keeps a shared cache from giving two people one key (reasoned).
- **Tell me what happened, *Without script*.** “Is not announced” is the Authoring Practices' remark about screen readers “at this time”. Say that they say it. The other linked claims in this recipe lack the word *read*, which its neighbour uses.
- **Tell me what happened, *The proof*.** The four figures add up to 52 of 65 places. Say what the other 13 are. “Lose her nothing” is stronger than [the note](../notes/recipes/tell-me-what-happened-real-messages.md), which says “little” for 23 of the thirty: an old selection can pass for a result.
- **Length.** Did it take? has about 3,100 words and answers three questions. *The old answer* has deciding facts of its own, and nobody with a late list will look under “I pressed it”. It could be a short recipe by itself.

## Not checked

Installed browsers, screen readers, touch and zoom. I did not rerun the probes of the wire, of the second press, of the words or of the toast against the line; I read their code, and their main figures are partly printed and partly judged.

## What was done

By the lead who took over both recipes. Every finding was checked first, and each one held. The new cases run beside a control that puts the old line back, in Playwright's Chromium 153, Firefox 155 and WebKit 26.6.

**Must**

- *“Look in the list”.* Repaired. The sentence now says “Reload the page and look in the list before doing it again”, and a paragraph says why, what reloading costs, and that an app able to read its list again should do that instead. Did it take? says that a list beside the form is behind whenever the page could not tell.
- *Inside another list.* Repaired as proposed, with `batches.contains(form)`. Its price is now stated: a form in a second list counts as outside, and its row is added to the first.
- *After a lost answer, “Press again”.* Repaired in the code, the table and the specimen. The words are chosen when the wait ends, by whether she has typed.
- *Two voices.* One paragraph in Tell me what happened and a few sentences in Did it take? say that they differ until the author rules, and what would decide. Put me back where I was is not mine to change; I report it.

**Should**

- *ARIA's caution.* Repaired: cited beside “A refusal interrupts”, with why a refusal qualifies, and the price in the recommendation.
- *“She is using it” after a save.* Repaired: the saved value goes to `defaultValue` too. The lead probe shows the interruption without it.
- *Someone else's change and its script.* Repaired: the markup carries the attributes, and the text says when to run the script. The lead probe runs the neighbour's lines, read from its file, on this notice. If they change there, it fails.
- *No `lang`.* Repaired both ways: `|| undefined`, and `record` comes last. A malformed `lang` still loses the line of history, but no longer the news.
- *The echo in a dialog.* Repaired: the script uses the status inside the form, if it stands outside the list and has one.
- *A used key comes back.* Repaired with `autocomplete="off"`, and a line under *What breaks it* for Back in Chromium and Firefox. Doing what the page then says adds the batch.
- *The sign-in page.* Repaired as proposed, with `redirected`.
- *The probe of the breaks.* Rewritten. It rebuilds the first version and runs both strangers' changes on that version and on the present one.

**Could**

- *`no-store` only printed.* The lead probe now expects two batches in Chromium and Firefox. WebKit stays on the form, so there is no Back to judge.
- *Chromium's source.* Repaired: “after a dropped HTTP/1.1 connection”.
- *A header to send.* Repaired: `private, no-cache`, with an expectation in the probe.
- *The Authoring Practices, and “read”.* Repaired. One sentence in *The proof* marks the linked claims, in place of a word at each.
- *The 65 messages.* Repaired: the other thirteen are plain echoes, and “little or nothing”.
- *Divide Did it take?* Declined here. The map lists eighteen recipes, and neither the map nor a nineteenth file is mine to write. I agree with the reason, and pass it to the integrator. The code of *The old answer* already stands alone.

**Length.** Both recipes grew, by about 330 words for Tell me what happened and 220 for Did it take?, code included. The growth is the disagreement, the stated limits and the new lines of code.
