# Handed over: let-me-have-it-back

What the Opus lead of this recipe reported when it finished, copied from the log of the run. The [recipe](../../recipes/let-me-have-it-back.md) went through a review afterwards, so where they differ the recipe wins. Paths are from `specs/006-next-key/`.

The recipe is repaired: recipes/let-me-have-it-back.md. I reran both strangers' probes first, and every fault they reported came back. It is about 300 words longer than before, roughly 2,550 words of prose against 2,250. The strangers' guesses cost more words than I could cut elsewhere.

**Recommended answer, unchanged.** Keep the thing if it need not go, and ask nothing. If somebody still holds it, act and leave a way back where it was, with the date until which it is kept. Ask first only when nobody will hold it, or nobody should. After a removal the focus goes to the line that says what happened.

**What changed in the markup**
- **The question:** Cancel now has `autofocus`. Being the first button was not enough: a link in the text took the focus in all three engines, and a scrolling list took it in Chromium.
- **The draft:** it is removed only when the page shows the same words, in an element with the id `saved`. An old "saved" page no longer deletes a later draft. A second tab that saves another note no longer loses the first tab's words, if that tab is reloaded or left normally.
- **The key shown once:** the server sends it in one answer only, and closing removes it from the page. Before, one more Enter showed it again.
- **The figure:** a hidden field, `seen`, carries the version the page showed her, so the server can compare. "Keep mine" no longer strips a field's own hint.

**What is now said plainly**
- **The answering page:** it redirects to the page or to the line itself, never to a section, and has no second `autofocus`. Either mistake lets the next Tab and Enter take off another batch.
- **The line:** a link in it goes after the button. In Safari, Tab may pass over buttons until a setting is on.
- **Answers that had no words:** what the page says after "Put back", after a "Put back" that fails, and after a deletion.
- **Where the exchange ends:** the old figure is kept only until she closes the notice or leaves.

**Removed.** The reset snippet is gone. It failed at a chosen file and at an exchanged field, as the stranger found, and I found that a second press copies the blanks. The recipe now says to leave Reset out, or to ask first.

**Checked in Playwright's Chromium 153, Firefox 155 and WebKit 26.6.** The lead probe runs the new markup and shows most faults beside their repair; it passes, and so does the specimen's probe. The second stranger's two probes still report failures, for the changes the recipe now warns against and for the old figure after Close. The first stranger's page is built from the old text and was not rebuilt. The escape, closing, held, fields, history and compose probes were not rerun this time. The refusals (a failed "Put back", and the server's comparison with `seen`) are described but were not run.

**Unknown.** What a screen reader says at the focused line, or of an alert already in the page at load; how a real keyboard repeats; undo and Tab in installed Safari; and Safari before 27.3.

**What would change my mind.** A duty not to keep what was deleted, or people who mistake the removed line for a batch still on the shelf. I found no study that compares undo with a question. The nearest trial favours a question where the act starts something outside the page at once, and the recipe says to ask there.

For the author:

- May the only Undo be in a toast? Recommended: no. The toast may say "Taken off", but the way back stands on the page where the thing was, until a named date. Nothing found argues the other way.
- How long should a tool of yours keep what was removed? No standard gives a number. Recommended: thirty days for anything on a server, said in the line itself. Where it is shorter, as in practical-pig, whose record ends when its server stops, the page should say so.
- Where does the focus go after Take theirs? decisions.md says the field. Recommended: the notice, which then offers the old value back. In a field inside a form with a submit button, a held Enter sent the form once for each repeat. The price is one Shift+Tab or more to get back to the field.
- Should the kit's example of an alert go on asking "Discard the draft?"? Recommended: no. Closing a dialog does not empty its fields, so the example teaches a question that is seldom due. Use the deletion of something shared, which nobody keeps.
- Should a form have a Reset button at all? Recommended: no. Undo does not bring the answers back, and the short script that copies them fails on a second press, on a chosen file and on a field replaced since. If a form must be cleared, ask first.
- Could you try two things in installed Safari, about two minutes? First, on dev/properties.html select the figure under importo, type 1405,0, press Take theirs, then Command and Z twice, and note each value. Second, on recipes/let-me-have-it-back.html take a batch off with Enter, press Tab once, and note whether "Put it back" has the focus. Neither changes the recommendation; they show whether Safari behaves as Playwright's WebKit does.

For the elements:

- dialog (src/components/dialog.md): say that the safe button of an alertdialog needs `autofocus`, even when it is the first button. A link in the text took the focus in all three engines, a scrolling list in Chromium, and WebKit focused the question itself when it was asked again over another dialog. Evidence: "the question, with more in it" and "a question asked again" in probes/recipe-let-me-have-it-back-lead.mjs, and the focus delegate section of HTML.
- dialog (src/components/dialog.md): it says the app may cancel `cancel` to keep the dialog open, without the limit, and does not mention `closedby`. Add that Escape can be refused only a limited number of times, that `closedby="none"` makes it do nothing (Safari from 27.3, read), and that `request-close` asks while `close` asks nobody. Evidence: probes/recipe-let-me-have-it-back-escape.mjs and recipe-let-me-have-it-back-closing.mjs, and the close watcher section of HTML.
- dialog (dev/dialog.html): the alert example says that the recipe being written will be lost. Closing a dialog keeps its fields (observed). The same "Discard the draft?" question also appears in dev/index.html, dev/button.html and dev/demo.html.
- callout and properties: document the exchange of values. The notice starts as `role="alert" class="warn"`, becomes `role="note"` with "Replaced: 600 g" and "Put 600 g back", has `tabindex="-1"` and takes the focus. No new CSS was needed in the specimen. Evidence: recipes/let-me-have-it-back.html and its page probe.
- properties (dev/properties.html): on Keep mine it removes the whole `aria-describedby`, so a field with a hint of its own would lose it. The recipe and the specimen now leave the attribute alone. That a reference to the removed notice does no harm is reasoned, not checked with a screen reader.
- properties (dev/properties.html) and the studio (dev/studio.html): Take theirs drops the person's words in both. The first focuses the field, the second leaves the focus on the body. The studio page does not start in WebKit. Evidence: the scout's probes/recipe-let-me-have-it-back-overwritten-fields.mjs, not rerun by me.
- dev/page.js: its command log throws on Take theirs and Keep mine in dev/properties.html, because the source has already left the page when `named()` calls `getRootNode().getElementById`. The scout saw the error; I read the code and did not rerun it.
- toast (dev/toast.html and toast.md): the example's only way back is an Undo without a handler, and it leaves with the message. Remove it or point to a lasting way back.
- button (button.md): the map proposes a warning about `type="reset"`. Let it say to leave Reset out, and why. Evidence: "CONTROL a copied reset" in the lead probe.
- Forms in which a button hands the focus to a field: one listener that ignores a repeated Enter stops a held key from sending the form. Decide whether the manual says so. Evidence: the guard and its control in the lead probe.

For its neighbours:

- Any recipe whose answering page uses `autofocus` (refused-and-corrected, tell-me-what-happened, put-me-back, did-it-take) should check two facts: a redirect to a fragment makes the browser skip `autofocus`, and an earlier `autofocus` on the page wins. A fragment that names the focusable line itself works. Observed in three engines, and read in HTML.
- which-of-these, all-of-these and any recipe that promises "one Tab": Playwright's WebKit passes over buttons with Tab and reaches them with Option and Tab. Apple documents a Safari setting for links and buttons. what-else already says this about Playwright's WebKit.
- map/answers.md ("Put it back as it was"): it calls reset native, with a warning. This recipe goes further and says to leave it out, because no short way back from it is safe.
- map/telling.md ("Can it be taken back?"), notes/map/telling-stop-and-ask.md and probes/telling-stop-and-ask.mjs: "the third Escape closes the dialog" and "typing or clicking did not reset this" need correcting. Playwright's `evaluate`, `isVisible` and `boundingBox` count as interaction. With nothing in between, only one Escape is held.
- Any other recipe whose probe counts Escapes or depends on user activation should check for the same Playwright effect, especially keep-this-beside-me and one-you-never-stocked.
- map/working.md ("Who can take it back?"): "the focus falls to the body" is true of dev/studio.html only. In dev/properties.html it goes to the field.
- put-me-back: it sends the focus to the next row's control and ignores repeats. Here a line stays in the row's place, so the focus goes to that line. The two agree if both say that the neighbour is for a row that leaves nothing behind. This recipe links there for that case.
- tell-me-what-happened: it already puts the focus on the "Removed" sentence and links to the document here for the exchange script; that heading is unchanged. It also says an alert is added with its words, while this recipe's notice is in the page at load, written by the server. Whether a screen reader speaks it then is unknown.
- refused-and-corrected: a draft in the browser's storage is cleared only when the answering page shows the same words, in the element with the id `saved`. A refusal should therefore not carry that id. Reset leaves `aria-invalid` and custom messages behind.
- did-it-take: a held Enter on a plain form sent the same request 26 times while the answer was slower than the key. That is harmless only because the address names the act and the record. "Make a key" is different: each repeat would make another key, so it needs that recipe's guard. This recipe does not say so.
- whose-value: it links here for a value lost by clearing. The exchange in this recipe serves that case, but it was tried only on a plain text field, not on a select, a colour or a field inside a kit element.
- The BelType studio's guard, which refuses an undo sent to a field without the focus, also refused undos the person wanted when a scout copied it into a small page. This was not tried in the studio itself.
- practical-pig: its Undo is a good model of an honest refusal, but its pages do not appear to say that the way back ends when the server stops; only app/pick.md does. Read, not run.
