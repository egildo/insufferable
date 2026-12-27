# Log

## The answer

The log holds its document's three-part line, and little else safely. A line without a mark drops its words into the mark's column, a long path widens the page, and a pane stops following once closed. “Keep, with a paragraph” does not stand: it needs at least the mark made a condition or one rule, a wrapping rule, and a longer paragraph.

## What I saw

[element-log.mjs](../../probes/element-log.mjs), [element-log-pane.mjs](../../probes/element-log-pane.mjs). **Observed**: Chromium 153, Firefox 155, WebKit 26.6 agree.

**Words at 300 px**: left edge / room / lines (observed). Rule A is `time + :not(small.status) { grid-column: 2 / -1 }`; rule C, mine, is `span:last-child { grid-column: 3 }`.

Log|As built|A|C
---|---|---|---
every line marked|63/237|unmoved|unmoved
none marked|47/112|47/253|55/245
mixed, marked|167/133|63/237|63/237
mixed, unmarked|47/112|47/253|63/237
beside long unmarked|258/42/3|63/237|63/237

- Mixed logs have two edges at 610 and 1200 px too.
- A gives the room but leaves two edges, 16 px apart. C gives one. Both need a `span`: **bare words** cannot be selected, and neither rule moves them.
- **Markup alone**: a `<small class="status">` with no kind draws a grey dot, and the edges meet. In the kit's frame the word could be “Event”; “Done” would be untrue, since a command is logged as it is sent. The price is an empty word heard on every line (reasoned).

**What else a line holds** (observed, 300 px).

- A link, `code`, two sentences or a button inside the `span` stay in the box.
- A button after the `span` falls under the time and widens the time column from 39 to 91 px.
- “25 Dec 2026, 17:05” stays on one line; its column takes 140 px, leaving 136.
- A hundred unbroken characters widen the page by 471 px. `break-word` changes nothing. `overflow-wrap: anywhere`, on the `span` or the `ol`, ends it, and the columns return to 39, 8, 237.

**In the shell's pane** (observed, 1280 × 600).

- The lines that measure the end and scroll work with the pane as the box. `run.firstElementChild.append` does not: it puts the line in the pane's header.
- Gone up, her place holds; back at the end, following resumes. Without the script, nothing follows.
- **Closed, then opened**, she is over 600 px behind: a hidden pane measures zero and ignores the scroll.
- The pane's title and count scroll away.

**The role.** [`aside`](https://www.w3.org/TR/html-aria/#el-aside) does not allow `log`; [`section`](https://www.w3.org/TR/html-aria/#el-section) and [`div`](https://www.w3.org/TR/html-aria/#el-div) do (read). With a `div` round the `ol`, Playwright's ARIA snapshot reads complementary, log, list (observed). The pane stays the scroller, so script and `tabindex="0"` go on the pane (reasoned).

**Time.** “10:42” is a [valid time string](https://html.spec.whatwg.org/multipage/text-level-semantics.html#the-time-element) (read). It omits day and zone, for eye and attribute. Sentence: “A log read on another day says the date, in its words and in `datetime`.”

**A list to listeners?** Chromium keeps list and items; `role="log"` on the `ol` removes them (observed). [WebKit's source](https://github.com/WebKit/WebKit/blob/main/Source/WebCore/accessibility/AccessibilityNodeObject.cpp#L425) (read) makes a `ul` **or `ol`** without visible markers a plain group, unless it is inside `nav`, has an explicit role such as `role="list"`, or its items have `::before` content. Its comment says otherwise of ordered lists; the code decides. James Craig [wrote in 2018](https://bugs.webkit.org/show_bug.cgi?id=170179#c1) that this is on purpose and `role="list"` overrides it. [ARIA in HTML](https://www.w3.org/TR/html-aria/#el-ol) allows that role on `ol` but does not recommend it.

By the same rule (reasoned):

- **Breadcrumb, pagination**: exempt, by `nav`.
- **Tree, combobox**: exempt, by role.
- **Chips, avatars**: not exempt; the avatars' `aria-label` then names a group.
- **Log**: not exempt, unless inside `nav`.

## What surprised me

- A log with no marks at all is nearly right (a long line gets 245 px); the fault needs a mix.
- The recipe's two pages leave out `class="log"`: their bare lines break only when dressed in the kit.

## What I could not settle

- What VoiceOver says of `ol.log`, with and without `role="list"`, and whether installed Safari ships that source.
- A pane never opened before the run starts: by the same arithmetic it opens at the top (reasoned).
- Keys in WebKit's pane, installed browsers, the phone sheet.
