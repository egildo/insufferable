# Handed over: did-it-take

What the Opus lead of this recipe reported when it finished, copied from the log of the run. The [recipe](../../recipes/did-it-take.md) went through a review afterwards, so where they differ the recipe wins. Paths are from `specs/006-next-key/`.

The recipe is repaired: recipes/did-it-take.md. Both strangers were right about the main fault. After a yes, a second batch equal to the first was dropped while the page said "Added".

**The key rule now.** A yes uses up a key, and the page takes the next one when she writes in the form again. The server cannot tell the second click of a double click from a second equal crate; only the page can, because she typed. Pressing again without writing answers "Added once: Quince, 9 kg. To add another like it, write it again."

**The server's half now says**
- "The same contents" means the same fields; the pressed button does not count. If the answer to Add is lost and she presses the label button, the server keeps one batch and prints one label.
- Which key goes back after a yes, after a 409 and after any other refusal, for the script and for a plain form.

**Other repairs**
- The code obeys a button's own formaction, and survives a field named action.
- An empty list may be a blank line, and is never called "from before".
- The script asks a separate address for the bare rows. That one address for both could bring the bare rows back as a page is reasoned, not tried.
- The recipe now says how to build a Stop button, what makes the unavailable button look unavailable, and that a list beside the form goes stale.
- It says plainly where it ends: a photograph, a field filled by the app's script, a name in Hebrew or Arabic.

**What I did not accept.** The two batches after Back in WebKit came from the test. WebKit had never left the form, so Back went to an older page with another key. I saw this in a throwaway probe that is not kept in the folder.

**Checked** in Playwright's Chromium 153, Firefox 155 and WebKit 26.6. The recipe's probe passes. I rewrote the stranger's break probe to run every break on the first version, which still breaks, and on this one, which does not, apart from the photograph and the script-filled field, where it shows the limit and the cure. The specimen follows the new key rule and its probe passes. Stop and the ten-second limit, sharing one AbortController, worked in all three engines, one run each. For the photograph, the picture was seen arriving in Chromium and Firefox; in WebKit only the request type could be checked.

**Recommendation, unchanged.** type="button" on every button that does not send, a server-issued key in every form that adds something, one flag and one honest sentence in the page.

**Price.** The server pays a unique column and an answer for each case. The writer pays about thirty lines per app. The person pays one extra press after a lost answer and a correction, and must write again what she wants twice.

**What would change my mind.** An app whose additions can be recognised without a key, by a number the person writes or a name that must be unique.

**Length.** The file grew from about 2,600 to 3,100 words, code and tables included. The growth is the missing server rules and the stated limits.

**Not known.** Whether installed browsers resend a dropped post; what screen readers say of a busy button or a repeated sentence; how often two equal batches follow each other in real work.

**Files**
- recipes/did-it-take.md
- recipes/did-it-take.html
- probes/recipe-did-it-take-lead.mjs
- probes/recipe-did-it-take-break.mjs
- probes/recipe-did-it-take-specimen.mjs

For the author:

- After a yes, should the form keep its words or empty itself? The recipe keeps them, and someone who wants the same batch again must write it again. I recommend keeping them, because she may only be changing the kilos. If equal batches in a row are common in your work, empty the fields at each yes instead, unless she has already typed on.
- Should a form that adds something always carry a key, even in your local tools (practical-pig, tabularius)? I recommend yes where an addition is hard to notice or undo. Elsewhere the flag and an honest sentence are enough, provided the sentence does not promise that pressing again is safe.
- When a lost answer is followed by a correction, should the server ask ("Not added yet… Press again to add this one too") or silently change the first record? I recommend asking. Changing the first would overwrite a real batch when someone goes Back to add a similar one. The price is one extra press, and a quick double click would give that press before she has read the question (reasoned).
- In forced colours, may the busy button name a system colour? decisions.md declined this under rule 8, noting it was not measured. It has now been seen in emulation: Chromium closes the ring into a circle with bare words under it, and Firefox paints neither ring nor words. I recommend reopening the ruling for this one state, after a look at real Windows and installed Firefox.
- Would you run the installed-browser test? In probes run SERVE=1 node recipe-did-it-take-wire.mjs, open the printed address in each browser, press Save once and read the arrivals. It would not change the recommendation, but it would show how urgent the server's half is.

For the elements:

- Button, document: remove the advice in the Busy paragraph of src/components/button.md that a button not to be pressed twice is also aria-disabled. Observed: aria-disabled stops no press, and on a busy solid button the arc falls to 1.06:1 in light and 1.26:1 in dark; on a pressed toggle, 1.32:1 and 1.68:1. Say instead that the app returns early in submit, and that a sentence in a status carries the wait. Evidence: probes/recipe-did-it-take-second-press.mjs.
- Button, stylesheet: a busy button whose words are in a span has no accessible name in the three engines, because button.css hides children with visibility: hidden. Candidate repair, tried: opacity: 0 on the children restores the name and gives an identical picture in normal colours. Its look in forced colours was not compared. Evidence: probes/recipe-did-it-take-lead.mjs, block 5.
- Button, forced colours (emulated): the busy ring's arc and track become one colour in Chromium, a closed circle with bare words showing under it; Firefox paints neither ring nor words. Needs real Windows and installed Firefox. Evidence: probes/recipe-did-it-take-words.mjs.
- Toolbar, tabs, sortable table header, chips: the documented buttons have no type and are dead inside a form once they carry a command. Repair already proposed in map/working.md: the element writes type="button" where it writes command and finds no type, and the examples show it. Observed for toolbar, sort and tabs; the chip follows by HTML's rule. Evidence: probes/working-lead.mjs, block 8.
- Skeleton, document: it gives no words, and the app must remove it and aria-busy on failure as well as success. Show a sentence beside it, and let the script draw it, so that a page without script is not left with bars. Evidence: probes/telling-wait-and-fail.mjs and probes/recipe-did-it-take-words.mjs.
- Empty, document: show "No batches yet" beside "We could not load them". With the words removed, the box and markup are the same apart from the action. Evidence: probes/recipe-did-it-take-words.mjs.
- Spinner and busy button, documents: with reduced motion, working and abandoned are identical in markup, picture and tree, so words beside them are a condition of use. Evidence: probes/recipe-did-it-take-words.mjs, block 3.
- Progress, document and stylesheet: with reduced motion the indeterminate bar still sweeps, though progress.md says it stands still. Reasoned cause: progress:not(.spinner):indeterminate outranks the rule in the media query. Observed by an earlier scout, not rerun by me. Evidence: probes/telling-wait-and-fail.mjs.
- Any element that carries a form value or fills a field by script: the recipe's key now changes on the form's input event, so such an element must send a bubbling input event when the person changes it. A native field filled by script without the event met "Not added yet" at the next press; with it, the batch was added (observed). Whether each of the kit's elements does this was not checked. Evidence: probes/recipe-did-it-take-break.mjs, block 7.

For its neighbours:

- Put me back where I was and Tell me what happened: the faults I reported earlier are gone from their files as they now stand. The first says "is still listed. The server did not confirm"; the second says "Look in the list before doing it again" and promises nothing about pressing twice. Nothing left to do.
- Read it, work down it, or write in it: it sends its reader here for how Move up is sent and what to do if it fails. The answer here is to send the result ("place 3") and not the step ("up one"), so that a repeat does no harm. This is reasoned, not tried.
- A place, an answer or a view: Cache-Control: no-store on a page with a form gives Back a fresh key, which defeats the server's recognition when there is no script. Observed in Chromium and Firefox; WebKit stayed on the form when the connection dropped, so Back from there leaves the form altogether.
- Any recipe whose script fetches a piece of a page: this one now gives the bare rows an address of their own (/picked/rows), because one address with two answers may let a browser bring the piece back as the page. Reasoned, not tried.
- Any recipe that sends form.action: a field named action hides it, and nothing reaches the server (observed here in three engines). form.getAttribute('action') does not have the fault. Put me back where I was uses form.action in its printed code, harmless there while no control has that name.
- Any recipe that puts a person's or a fruit's name in a sentence with a figure: a Hebrew name moved the figure to its wrong side in all three engines. <bdi>, or U+2068 and U+2069 in plain text, cures it.
- Map, telling, "I went into a tunnel": the two posts from Chromium happen only on a connection already open, and one on a fresh one. Firefox sends ten on both, WebKit one. A key the server knows kept one batch in all of them.
- Practical-pig: post() in app/pick.html turns any failure into ok: false, so undo() says "Nothing put back" and moves say "Not moved" when the outcome is unknown. Its chat server answers a second message during a run with 409 and a sentence, a good example in use of the server recognising the second press.
- Tabularius: fill() in src/inspect/app.js already makes both distinctions the recipe needs for late answers: the newest question, and whether the old content belongs to the same question (its keep argument).
