# Handed over: tell-me-what-happened

What the Opus lead of this recipe reported when it finished, copied from the log of the run. The [recipe](../../recipes/tell-me-what-happened.md) went through a review afterwards, so where they differ the recipe wins. Paths are from `specs/006-next-key/`.

The recipe is repaired: recipes/tell-me-what-happened.md. It grew from 2,144 to about 2,570 words including code (about 1,960 in prose), so it is over the 900 to 1,800 guide and longer than it was.

**The answer, with one change.** Ask what she loses if she never sees the news. The four homes stand: an echo, a message that stays, the same message interrupting, and a history. I moved one boundary. The builder saw that the words kept interruption for a value in her hands, while the script made every refusal an alert. The recipe now says that a refusal of what she has just pressed interrupts, because she will go on as if it were saved. A message that stays without interrupting is one she needs later, such as "11 of 12 printed. Did not print: 7."

**What the strangers found.** I reran the breaker's probe on the old text, and every break came back in the three engines. I reran the builder's probe too, but read only the end of its output; what I read agreed with the note, including the scroll pulled back in Firefox and WebKit.

**What I repaired.**
- The script takes only forms that post to `/batches`. It leaves alone a submit the app has cancelled, and a button with its own `formaction` or `formmethod`. A search, a dialog's Close and "Save and print" work as the browser means them to.
- Each form waits by itself, so Remove works while Save is out. A second press on the same form is still ignored, and the recipe says so.
- After ten seconds of silence, or an answer without a sentence, the page says it could not tell, and the button works again.
- Success is the status of the answer, not the presence of a row.
- The pressed button's name is sent, and a field called `action` does no harm.
- A table row is replaced like a list item.
- If she is only reading elsewhere, the focus and the scroll stay with her and the line speaks. After a click in WebKit the script puts the focus on the button.
- A label printed at last leaves the list of failures.

**Where it now says it ends.** Someone else's change stops at the message: the recipe gives the test for "she is using it", and links the two buttons to "Take it away, and let me have it back". A refusal whose cause ends some other way must be taken away by the app. What to say while she waits, and recognising a repeated addition, belong to "I pressed it. Did it take?".

**Proof.** probes/recipe-tell-me-what-happened-lead.mjs now runs the printed page with the breaker's changes added. It passes in Playwright's Chromium 153, Firefox 155 and WebKit 26.6; after that run I changed only one sentence of prose. The specimen (recipes/tell-me-what-happened.html) needed no change, because its listeners were already limited to their own forms. Its two probes pass, and the link checker reports nothing for this recipe.

**A probe that now fails on purpose.** probes/recipe-tell-me-what-happened-break.mjs records the old breaks, so it prints FAILS for each one repaired. Its two cases that held still hold. I left it as the breaker wrote it.

**Not tried by any probe.** The Take theirs / Keep mine markup is printed without a script. Only the test for "she is using it" was run, in a small copy written from the recipe's words. The server's page without script is reasoned. My own fetch of Carbon's page gave no text; that claim rests on the breaker's reading.

**Unknown.** What any screen reader says for a burst, for repeated words, for an alert inside a status region, or when the focus lands on a sentence. Installed Safari, real zoom and touch are untried.

For the author:

- Should a refusal of what she has just pressed interrupt (`role="alert"`), or wait its turn (`role="status"`)? I recommend that it interrupts: she believes the thing is saved, and her next act rests on that. The price is a louder voice for small refusals. "I pressed it. Did it take?" puts its refusals in a status line, so the two recipes differ until you rule or a screen reader is heard.
- Should the kit present the toast as the exception, and a status line beside the button as the ordinary echo of a save? I recommend yes. The line was 8 px from the button and covered nothing. One short toast covered up to 56% of a focused field at 390 px wide. The price: after Enter in a field with the button out of view, the line is not seen and the toast is.
- May a toast ever hold a button? I recommend no: neither the only Undo nor a failure. Tabularius does otherwise and keeps a toast with Refresh until it is answered. That is safe because it does not time out, but by this recipe it is a message that stays and could be a callout.
- Should a value changed by someone else, which nobody here is using, be silent? I recommend writing the new value and a history line, with no announcement. The price is that a person who read the old figure a minute ago is not told. A mark beside the value is the next step if that does harm.
- Removed things: leave a sentence with Restore in the same place, or move them to a list of their own? I recommend the same place, as in "Take it away, and let me have it back": the focus then has somewhere to go and no toast is needed. The specimen shows the separate list, which needs an echo saying where the thing went.

For the elements:

- Toast, example page: dev/toast.html shows a plain save with Undo, and a failure that leaves after twelve seconds. Both contradict the recipe. The map's probe also observed that the toast is removed while the focus is on Undo. Repair by removing the buttons and the failure, not by improving the timer. Evidence: probes/telling-heard-and-kept.mjs, map/telling.md 'The toast itself'.
- Toast, document: toast.md, the comment in toast.css and manual.md line 104 say the time-out must stop under pointer or focus; toast.md cites WCAG 2.2.1 for it. The Understanding page says a message whose news can be found by other means sets no time limit (read, informative). If it is the only copy the criterion applies, and pausing is not among the listed ways to meet it (reasoned). State the condition instead: the page must also keep the words.
- Toast, paper: with the kit's stylesheet alone a toast prints (observed in three engines, recipe-tell-me-what-happened-specimen.mjs, section 'paper'). Candidate change: hide .toasts in print.
- Toast, covering: at 320 by 256 a long German toast wholly hid some focused controls in all three engines, three toasts covered 89% of the window, and six push the oldest off the top (observed, recipe-tell-me-what-happened-echo.mjs and the specimen probe). WCAG 2.4.11 asks that a focused control not be entirely hidden. toast.md lists a limit on how many show as not built; it should at least state the consequence.
- Callout: callout.md should say who takes an alert away (the app, when its reason ends, including when something other than the same form ends it) and that a close button should not be required (ARIA 1.2, alert, read). It should also say that `class="danger"` goes on the element with the role: the builder could not tell whether `class="callout danger"` was meant, and both drew alike (observed, Chromium). An alert kept empty in the page would probably be drawn as an empty box (reasoned from callout.css, not run). Add it with its words.
- Log: log.md should gain a paragraph on following a live log. Put role="log", a name and tabindex="0" on the scrolling box, never on the ol, which loses the list in Chromium's tree. Use aria-live="off" when a status sentence already speaks. Follow the end with a 2 px threshold. Evidence: recipe-tell-me-what-happened-specimen-log.mjs.
- Status: status.md should say that the mark announces nothing and is not role="status". The shared word invites the mistake (reasoned).

For its neighbours:

- Any recipe with a `submit` listener on the document: an unscoped one posts a search, keeps a `method="dialog"` form from closing, ignores an app's cancellation and loses the pressed button's name and `formaction` (observed in three engines). Reading `form.action` also fails when a field is named `action`; `form.getAttribute('action')` does not. "I pressed it. Did it take?" listens on its own forms and passes the button to FormData, but it still reads `form.action` (read, not run).
- I pressed it. Did it take?: three points to settle together. It puts refusals in a status line, this recipe in an alert. It has one flag for its form's two buttons, this one a wait for each form; both can stand, since that page has one form. Both now give up after ten seconds and say "could not tell". Here the advice is to look in the list, because this page sends no key. Its scout found that practical-pig's post() turns any failure into 'the server did not answer', after which the page says 'Not moved' although it does not know.
- Take it away, and let me have it back: this recipe links its heading 'The document' for what Take theirs / Keep mine do, so keep that heading. Its script reads the notice once, when the page loads. A notice that arrives while she is typing needs that part run on arrival, and neither recipe prints it (read in its code, not run).
- Put me back where I was: here the focus goes to the sentence that replaced the removed row. There it goes to the next item. Both hold: the first when a trace stays in place, the second when the item leaves the list. A detail it may want: focusing the pressed button at the press, when WebKit has not, lets the page later tell 'still here' from 'reading elsewhere' (observed).
- Explain this while I keep typing: practical-pig puts four mode instructions ('click where it goes, Esc leaves it') in a six-second toast. This recipe sends them there. When I last read that recipe, in the earlier pass, it did not mention a mode as a case.
- The map, telling.md: the claim that content repeated elsewhere escapes the timing rule was marked 'reasoned' when I last read it. It is now read, in the Understanding page for WCAG 2.2.1, which uses a toast as its example. 'Four homes' also needs a gloss: an interruption is a message that stays with a louder voice, not a separate place.
- Practical-pig, to report: about 14 of its 65 corner messages are needed for longer than six seconds. One message replaces another, so a refusal can be wiped by the next message (reasoned from the code). chatKeep uses a 32 px threshold, and the same threshold in our specimen pulled down a reader who was 20 px above the end.
- The link checker's only two broken links are in orchestration.md, to decisions.md and tasks.md, which the second phase has yet to write.
