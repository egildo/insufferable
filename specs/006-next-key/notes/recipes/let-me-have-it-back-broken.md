# Let me have it back: trying to break it

## The answer

The recipe holds on its own page, and breaks on small changes to it. The heaviest assumption is that the answering page puts the focus on the line that changed, with the way back one Tab away. An ordinary redirect to a section, or an ordinary `autofocus` higher up, loses that, and the next Tab and Enter removes a second batch. No break made a held Enter remove two batches or delete the notebook.

## What I saw

All **observed** in Playwright's Chromium 153, Firefox 155 and WebKit 26.6, alike unless said. The page is the recipe's own markup with a small server ([first probe](../../probes/recipe-let-me-have-it-back-break.mjs), [second batch](../../probes/recipe-let-me-have-it-back-break-second.mjs)). A FAILS line there is a break that worked.

### Breaks that worked

| Change | What happened |
| --- | --- |
| The server redirects to `/#shelf`, the list's heading | The focus is on the body. After removing the second batch, one Tab is the *first* batch's “Take off”, and Enter removes it |
| A search field with `autofocus` above the list | It takes the focus. One Tab is again the other batch's “Take off”. A held Enter leaves for `/find?q=` |
| The batch name is a link | The focus is on the line, but one Tab is the link, not “Put back” |
| A link in the question's text (“Export it first”) | The link gets the focus, not Cancel. A held Enter follows it in Firefox and WebKit; in Chromium the question stays open |
| The fourteen pages listed in a box that scrolls | Chromium only: the box gets the focus, not Cancel |
| A second tab saves a different note | The first tab's half-written note is gone after a reload. The script removes the one stored draft whenever any page shows `saved` |

- The focus rule for the question is **read**: a dialog takes [its first sequentially focusable descendant](https://html.spec.whatwg.org/multipage/interaction.html#focus-delegate), which need not be a button. “Cancel comes first in the source. That alone gives it the focus” is true only while nothing focusable stands in the text above.
- **Observed**: `autofocus` on Cancel repairs the link and the list together, in all three.
- **Reasoned**, not run: the redirect wants the line's own fragment or none; “one Tab away” wants “after whatever the line itself links to”; the draft wants removing only when the server's saved words are the stored ones.

### Breaks that did not work

- Redirect to the line itself, `/#batch-1`: the focus still arrives on the line.
- A long title on the question: Cancel keeps the focus, and a held Enter sends nothing.
- A script 1.5 s late: “Keep mine” pressed early does nothing and sends nothing.
- A held Enter on “Take off” with the section redirect: one batch only.
- **Take theirs**, then “Close”: the old figure cannot be had back. It does happen, but she chose Close, so I count it as a limit. “Neither is ever lost” should say “until she closes the notice or leaves the page”.

### Two links

- [Dialog focusing steps](https://html.spec.whatwg.org/multipage/interactive-elements.html#dialog-focusing-steps), **read**: they send you to the focus delegate above. “Its first control” is narrower than the standard, as the link case shows.
- [The clinicians' trial](https://pmc.ncbi.nlm.nih.gov/articles/PMC3638184/), **read**: 4,028 providers, a one-click question, odds down 16% (odds ratio 0.84, interval 0.72 to 0.98). It says what the recipe says. The measure is a proxy: orders retracted and re-entered for another patient, right about 76% of the time.

## What surprised me

WebKit, which leaves links out of the Tab order by default, still gives a link the focus when a dialog opens.

## What I could not settle

A refused request (a failed “Put back”) has no markup in the recipe, so there was nothing to break: where the focus goes then is unsaid. Also not tried: installed Safari, a real keyboard's repeat, a screen reader.
