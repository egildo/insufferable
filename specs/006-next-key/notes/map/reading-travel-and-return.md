# Reading: jumping away and coming back

Probes: [main](../../probes/reading-travel-and-return.mjs), [follow-up](../../probes/reading-travel-and-return-followup.mjs), [specimen](../../probes/reading-travel-and-return.html). Engines under Playwright: Chromium 153.0.8010.12, Firefox 155.0, WebKit 26.6 (Alt+Tab there). Viewport 800 by 600. Real key presses; the script placed focus and scroll first.

## The answer

A plain link to an `id` carries the person there: the page scrolls and the next Tab sets off from the target. It does not bring them back by itself. The footnote needs a written link back, a sticky header needs `scroll-padding-top`, Firefox needs `tabindex="-1"` on a skip target that begins with a link, and inside a scrolling pane Back returns nothing.

## What I saw

| Journey | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| Footnote mark, Enter: scroll, focus, next Tab | note, `body`, note's link | same | same |
| Link back: where the mark lands; next Tab | top edge; link after mark | same | same |
| Back: scroll; focus | exact; `body` | exact; `body` | exact; `body` |
| Next Tab after that Back | skip link, page top | note's link, far below | note's link, far below |
| Skip to `main`, no `tabindex` | inside | inside | inside |
| Skip to a block that begins with a link | first link | **second link** | first link |
| Deep link under a 60px sticky header | heading hidden | hidden | hidden |
| Pane: Back after an in-pane jump | **not restored** | not restored | not restored |
| Back to an entry whose URL has `#…` | **goes to the fragment**, not the place left | restored | restored |

All rows **observed**, in the probes above.

- **Footnote return.** The link back restores focus, ring and next Tab, but puts the mark, once mid-screen, at the top edge. Back restores the view and loses the keyboard place; after Tabbing into the note it leaves focus on a now off-screen link.
- **Cited twice.** A single link back delivered the second mark's reader to the first. Two named links work if the person remembers which. Back returns to the right one.
- **Popover** (`popovertarget`, no script). Scroll and focus stay, Tab enters the note, Escape returns to the button. In print the note is `display: none`; the endnote prints. A link inside it jumps and leaves it open, even after Back. A `div popover` written inside a `p` ends the paragraph. The trigger looks like a button, not a note mark.
- **Missing `id`** (must fail): the address changes; scroll and focus stay; next Tab is the following link.
- **Skip links.** Without `tabindex`, `activeElement` is `body` yet Tab continues inside the target. With `tabindex="-1"` the target takes focus and draws a ring, and Firefox stops skipping the first link.
- **Sticky header.** `html { scroll-padding-top: 60px }` cleared it for deep link, link back and Shift+Tab. `scroll-margin-top` on headings cleared only the deep link. Without either, a focused link sat wholly under it.
- **Shell pane.** The pane head scrolls away as shipped. Made sticky by the app, it hid the heading; padding on `html` did nothing, on `main.pane` it worked. Only the header's writer knows the value.
- **`:target`** stays on the linked heading after scrolling away and returns on Back: it names the section linked, not where the person is. The kit draws nothing for it (no `:target` rule in `src/base.css`).

## Required or advised

All **read**.

- HTML [fragment scrolling](https://html.spec.whatwg.org/multipage/browsing-the-web.html#scrolling-to-a-fragment) scrolls, focuses the target if it can, and moves the starting point there. History [should restore](https://html.spec.whatwg.org/multipage/browsing-the-web.html#restore-scroll-position-data) every scrollable region, panes included.
- HTML's [footnote idiom](https://html.spec.whatwg.org/multipage/semantics-other.html#footnotes) only suggests links both ways, as [DAISY](https://kb.daisy.org/publishing/docs/html/notes.html) advises.
- WCAG [2.4.11](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html) requires that focus not be wholly hidden by the author's content. [G1](https://www.w3.org/WAI/WCAG22/Techniques/general/G1) is one technique for skip links.
- [DPUB-ARIA](https://www.w3.org/TR/dpub-aria-1.1/#doc-endnotes) requires a list inside `doc-endnotes`; `doc-noteref` and `doc-backlink` name the two links.

## What surprised me

- Back is the worse keyboard return, in all three engines.
- `tabindex="-1"` is not old advice, against the brief's hunch that a link may be enough everywhere.

## What I could not settle

- **Unknown:** what a screen reader reads after a jump that leaves `activeElement` on `body`. A test with VoiceOver and NVDA would settle it.
- **Unknown:** installed Safari and Firefox, and the real Back button; Playwright's `goBack` stood in.
- **Unknown:** whether engines restore a pane after leaving the document; only same-document Back was run.
