# News: callout, status, toast, log

“What just happened, and must I do something about it?” The four elements are four homes for the answer. A callout stays beside its subject, a status is a mark, a toast passes by, and a log keeps the rest. The choice between them is made in [Tell me what happened](../recipes/tell-me-what-happened.md), and it holds. No element is missing, and none is too many. What fails is narrower: a word said twice, a mark that loses its shape, a message on every printed sheet, a column that moves.

| Element | Disposition | In a line |
| --- | --- | --- |
| [Callout](#callout) | change, in its document and page only | How it arrives, stays and leaves is written down |
| [Status](#status) | change | The word is written once; the mark keeps its shape without its ground |
| [Toast, on paper](#toast-on-paper) | change | It does not print |
| [Toast, with nothing to press](#toast-with-nothing-to-press) | waiting on the author: may an Undo or a failure be in a toast? | No, and no buttons |
| [Log](#log) | change | The words have their own column, and the document says how a log follows its end |

## What the family shares

**Colour is never the news.** Take it away and the three kinds of callout are one drawing, and so are the three of the toast (observed, Chromium and Firefox in emulated forced colours; Chromium on paper). The words say the kind, and they are enough. Where several callouts must be told apart at a glance, a status mark before the words does it, with parts the kit has. So the author's question about states in forced colours asks nothing of this family. No system colour is named here.

**Two patches**, made against `cda1976`: [`news.patch`](./news.patch) holds everything marked *change*. [`news-toast.patch`](./news-toast.patch) goes on top of it, after the ruling. Both were applied to a copy of the kit, first one and then both. It builds, and its 108 tests pass (observed). Two trials ([one](../notes/elements/news-tried-1.md), [two](../notes/elements/news-tried-2.md)) led to corrections in both patches, which [`tried-news.mjs`](../probes/tried-news.mjs) holds against what they replace. The plans for [marks](./marks.md) change the same line of `guide.md`, so whoever comes second writes that sentence by hand. If another hunk no longer applies, the section says what it must achieve. `dist/` and `CHANGELOG.md` are in neither.

**One proof.** [`element-news-lead.mjs`](../probes/element-news-lead.mjs) tries status, the toast on paper and the log, before and after. When the work is built, run `pnpm build`, then `node specs/006-next-key/probes/element-news-lead.mjs --built`. It passes on the copy, and fails on today's kit in every engine, as it should. “All three” means Playwright's Chromium 153, Firefox 155 and WebKit 26.6, not installed browsers.

**Needed from [the shared family](./shared.md): `hidden` should hide.** None of the four disappears when it has the attribute, because our `display` outranks the browser's. The same is true of about twenty others ([list](../notes/elements/callout.md)), and practical-pig's welcome page carries a rule of its own for it. A repair in `callout.css` alone does not reach the notice in a property row, which has a stronger rule. [One rule in a layer after the components](./shared.md#hidden), `ins.last`, does. The shared plan owns it. Nothing below waits for it.

## Callout

**Change, in the document and its page.** The sheet is right; the document leaves out three things that a page then gets wrong. Ready.

**Case and evidence.** “Not saved: the notebook is full.”

- **It arrives.** ARIA's draft asks for live regions to be there early and empty, with [one exception, the alert](https://w3c.github.io/aria/#aria-live), announced when it is rendered (read). Our document already adds it whole. A page that copies the Authoring Practices' example leaves an empty one waiting, and the kit draws it as a tinted box 26 px high (observed, all three).
- **It can wait its turn.** The sheet knows two roles, `note` and `alert`, and practical-pig wrote `role="status" class="warn"`, which draws nothing. A note inside a status that was there from the start keeps the callout's drawing, and takes no room when empty (observed, all three). Tabularius does nearly this.
- **It speaks of a field.** With `aria-describedby` on the whole notice, the field is described as “Changed elsewhere to 131,04 € Take theirs Keep mine”. On the sentence alone, it is the sentence (observed, Chromium's tree).

**Tried:** the sentences and the page, in all three engines, and the empty status in a column with a gap. **Not tried:** the sentence on focus, and any screen reader.

**Before and after.** Nothing is drawn differently, so there is no sketch. The new markup is the quieter voice:

```html
<div role="status"></div>
<!-- the app puts one in: -->
<div role="note" class="warn"><p>11 of 12 printed. Did not print: 7.</p></div>
```

The empty status takes no room in ordinary flow; in a flex or grid column with a gap it takes one gap more (observed, all three). The document also says that a callout stays beside its subject and is scrolled to if it lands out of view, that the app takes it away when its reason ends, and that a focus inside it moves to its subject first. The words must say its kind.

The sentence alone as a field's description is not in the document: [the property row](./panes.md#properties) names the whole notice by its `id`, and its script finds the notice that way.

**This does not wait for the ruling on interrupting.** If a refusal interrupts, it is an `alert`; if not, it is a note in a status. The kit draws both. The exception is a property row, where the notice must be the row's own child: inside a wrapper it squeezes the field to 26 px at a width of 390 (observed). If the author rules that a refusal there should wait, [the plan for properties](./panes.md) must let `role="status"` span the row.

**Considered.** Hiding an empty alert with a rule. It would cure a page that nobody was found to have written. A sentence is enough until one is. Drawing `role="status"` itself: that role is also the toasts' region and the combobox's count.

**Edits.** `git apply --include='*callout*' specs/006-next-key/elements/news.patch` changes `src/components/callout.md` and `dev/callout.html`, which gains a button that puts a note into a status. Leave alone `callout.css`, its tokens and its drawing.

**Exit.** `pnpm test` passes, and on the page **Print twelve labels** draws the warning and logs it. `dev/properties.html` and `dev/studio.html` are the properties plan's. To back out, revert.

Unknown: what a screen reader says for a note inside a status. VoiceOver with Safari would settle it. If it is silent, the wrapper is worth nothing and the sentence must go.

## Status

**Change.** The document's example says its word twice, and four of the six marks become one ring where grounds are not drawn. Ready.

**Tried:** the case and the rule, all three; the sheet for paper in Chromium only. **Not tried:** a real Windows theme, a grey printer, a screen reader.

**Case and evidence.** “Which of these files are in use?” In the studio's table the answer is a mark alone, with its word inside.

- **The word.** `<small class="status ok">Synced</small> Synced` gives “Synced” twice in the tree and in copied text. With an empty mark it is given once, at the same size and place (observed, all three). Practical-pig repeats the word in this way in four places; tabularius already leaves the mark empty.
- **The shape.** In forced colours “Synced” and “Not used” are the same ring, and so are the grey dot and `new`. The triangle breaks in two. On paper without backgrounds they differ by colour alone (observed, Chromium). The reader who sees this cannot see the hidden word either.

**Before and after.** [See both](../sketches/status.html). The example becomes:

```html
<small class="status ok"></small> Synced
<small class="status ok">Synced</small>   <!-- where there is no room for a word -->
```

In [`status.css`](../../../src/components/status.css), nested in `small.status`, after the `@apply`:

```css
/* On paper and in forced colours a ground is not drawn: there the border reaches the middle and keeps the mark filled. Not on screen, where WebKit then drops the word inside from copied text. */
@media print, (forced-colors: active) {
  &:not(.off) {
    border-width: calc(t(insufferable.ins.status.inlineSize) / 2);
  }
}
```

Phase 1 answered paper with a sentence, “the word is the answer”. The sentence stays, and is not enough for a mark that stands alone. The rule moves no mark, changes no colour, and leaves the screen as it is. The first draft applied it everywhere: in WebKit, `File <small class="status ok">Synced</small> end` then copied as “File end” ([trial](../notes/elements/news-tried-1.md)).

**What it does not do.** The grey dot, `ok` and `new` are one disc, in ordinary colours too, so “each has its own shape” was never true. The document now says so, and asks for the word where two of them stand together. A fourth shape would be a new thing to learn for a case nobody has met.

**Considered.** `print-color-adjust: exact` mends paper alone. A width in the tokens would need a step of 4 px that nothing else wants, or a token that is half another, which the tokens do not have.

**Who pays.** On paper and in forced colours `--ins-status-border-width` reaches only `off`. No app of the author's sets it.

**Edits, in order.** `git apply --include='*status*' --include=dev/index.html --include=manual.md --include=guide.md specs/006-next-key/elements/news.patch`

1. `src/components/status.css`.
2. `src/components/status.md`, `dev/status.html`, four marks in `dev/index.html`, a sentence each in `manual.md` and `guide.md`.
3. By hand, in `CHANGELOG.md` under *Unreleased*: the mark is filled by its border; the word is written once.

Leave alone the tokens and the drawing, whose fill is the ground. Leave the marks in `dev/log.html`, `dev/shell.html` and `dev/studio.html` with their words inside: there the words beside say something else.

**Proof and exit.** The probe expects `ok`, the grey dot and `new` each to differ from `off` in forced colours, and every mark to be 8 by 8 px. The control is that `ok` and the grey dot are still one picture. For paper, [the scout's probe](../probes/element-status-shape.mjs) compared printed sheets with the same rule. After building, its lines named *today* must fail, since today is what changed. Stop there. To back out, revert.

Unknown: a real Windows contrast theme, and a grey printer.

## Toast, on paper

**Change.** Ready, whatever is ruled below.

**Tried:** screen and print styles, all three; a printed sheet in Chromium only.

**Case and evidence.** She saves, and prints at once. “Quince paste saved.” is on all three sheets, over the text of two (observed, Chromium's PDF, [probe](../probes/element-toast-paper.mjs)). A box fixed to the window is repeated on every page. The recipe asked each app to hide it. The kit fixes the box to the window, so the kit owes the rule. Nobody was found who wants a toast on paper.

**Before and after.** [See both](../sketches/toast.html), and print the page. At the end of [`toast.css`](../../../src/components/toast.css):

```css
@media print {
  .toasts {
    display: none;
  }
}
```

An app that wants it writes `@media print { .toasts { display: grid } }` in its own sheet (observed to win).

**Edits.** `git apply --include='*toast*' specs/006-next-key/elements/news.patch` changes `toast.css` and one line in `toast.md`. By hand, a line in `CHANGELOG.md`.

**Exit.** The probe's *on paper* lines hold, with the toast still on the screen as the control. In Firefox and WebKit only the style for print was read; no sheet was printed.

## Toast, with nothing to press

**Waiting on the author:** may an Undo or a failure be in a toast? This plan takes the recommended answer: neither, and no buttons at all.

**Case and evidence.** “Give it back.” Our page puts Undo in a toast. The pointer leaves, the toast goes, and the focus on Undo falls to nothing (observed, all three, [probe](../probes/element-toast.mjs)). A message that leaves by itself is a poor place for whatever must be answered.

**Tried:** the patched pages in all three, pressed quickly. **Not tried:** a screen reader, when a message replaces one with the same words.

**The case against, tried.** Tabularius has two toasts with a button, and they stay until used. They are the honest counterexample, so we rebuilt both and set them against a callout.

| | In a toast | In a callout |
| --- | --- | --- |
| The copy was refused; here is the text | always in view; covers 63% of the button at 390 px; four presses of Tab away | beside the button, two presses away; near the bottom it is out of view unless the page scrolls to it |
| The page is out of date; Refresh | always in view; covers about 80% of the field in use, at 390 px | at the head of the page, lost once she scrolls; in a line that does not scroll, always in view and over nothing |

So the rule holds on two conditions, which the document states. The callout is scrolled to, and news about the whole page goes in a line at the head that does not scroll. What the toast does better is real: it never moves what she is reading, and a callout can move it by 100 to 200 px. If somebody watches a reader lose her place because of that, look at this again.

**One at a time belongs to the same ruling.** Twelve messages piled up at 1200 by 500 put the first out of reach above the window, and the wheel does not bring it back (observed). Replacing is safe only when no message holds the sole Undo.

**Before and after.** The [sketch](../sketches/toast.html) has the same two pieces of news both ways. The published example becomes:

```html
<div class="toasts" role="status"></div>
<!-- the app puts one in, in place of the last: -->
<div class="toast"><p>Quince paste saved.</p></div>
```

**Edits, in order.** After `news.patch`, `git apply specs/006-next-key/elements/news-toast.patch`:

1. `src/components/toast.md`, and the comment at the head of `toast.css`.
2. `dev/toast.html` and the toast in `dev/index.html`: two plain messages, the second replacing the first. The page's own buttons stay in view, so it says that a real page would put the words beside them.
3. `dev/callout.html` and `callout.md`: the warning is shown in two places, no longer three.
4. A sentence in `manual.md`, two lines in `specs.md`, and the comment on `dismiss` in `src/commands.ts`. The command stays, for the notice in a property row.

**No rule goes yet.** `warn`, `danger` and the room for a button stay in the sheet, the tokens and the drawing. Practical-pig colours its errors with `danger` through one function, `msg`, and tabularius sends `warn` by default. When both have moved, a second change can remove the variants from `tokens/toast.tokens.json`, and the close mark from `toast.component.kdl`. That will be a breaking change with its own line in the changelog.

**What the two apps would do**, in their own time. Practical-pig: about 14 of its 65 messages are needed for longer and want a callout. Tabularius: the refused copy goes beside its button, the stale notice under its header, and each toast replaces the last.

By hand, a line in `CHANGELOG.md`.

**Exit.** No “Undo”, `danger` or `<button class="plain">` in `dev/toast.html` or in the examples of `toast.md`. Pressing the page's two buttons quickly leaves one message, which goes after six seconds. `pnpm test` passes. If the ruling is the other way, drop this patch; the buttons in the examples then need `type="button"`.

Unknown: whether anyone notices a line at the head of the page while looking elsewhere. Nobody was watched.

## Log

**Change.** A line without a mark moves every other line, and a path runs out of the box. Ready.

**Tried:** columns, paths and the following script, all three. **Not tried:** a real wheel, trackpad or finger against a fast stream; a log that drops old lines; a screen reader.

**Case and evidence.** “What went on this morning?” Some lines have an outcome, “Printed 2 pages”, and some only record a fact, “Mira noted Quince jelly”.

- **A line without a mark** puts its words in the mark's column, which widens for them. At 300 px, beside a long line of that kind, “Printed 2 pages” had 42 px and broke into three lines (observed, all three).
- **A path** of a hundred unbroken characters widens the page by 471 px (observed, all three). The base's planned rule for long words does not reach into a grid.
- **A pane that was closed** opens far behind the end: a hidden box cannot be scrolled, and [the recipe's lines](../recipes/tell-me-what-happened.md#twelve-labels) measure only at the moment of adding (observed, all three).

**Before and after.** [See both](../sketches/log.html). In [`log.css`](../../../src/components/log.css), last in `ol.log`:

```css
/* What happened stands in its own column, with a mark before it or without, and a long path breaks. */
& > li > :not(time, small.status) {
  grid-column: 3;
  min-inline-size: 0;
  overflow-wrap: anywhere;
}
```

`min-inline-size` looks redundant and is not: without it, WebKit left a path in a right-to-left log at 624 px (observed). A log with a mark on every line does not move. One with none starts its words 8 px further in. No app of the author's uses `ol.log` yet; the frame of our own pages does, without marks.

**The document gains** five things: the words go in one element, with any link or button inside; the mark is for how it went, and may be left out; a log read on another day says the date; where the role goes; and how to follow the end. The last is a dozen lines of script that ship with the document, since the recipe does not. They watch the box as well as the lines, so a pane catches up as it opens. Only going up stops them. A simpler version, which believed every scroll, lost the end when the box shrank at the wrong moment (observed, all three). It also looks for itself before it scrolls, because a line can land before the scroll event: without that, a reader in Chromium could not leave a stream of one line every 16 ms, ten tries in ten. With it she left in all ten, in Chromium and WebKit. Firefox let her leave nine times in ten, with or without (observed).

**Considered.**

- *A grey mark on every line*, with a word such as “Event”. No rule would be needed, and everyone who listens would hear an empty word on each line.
- *Words across both columns*, `grid-column: 2 / -1`. It gives the room, but leaves two edges, 16 px apart.
- *An element that follows its end.* No app has asked for it. Two that write these lines would be the moment.
- *The mark on the first line of a long entry.* It stands at the middle today, as the checkbox did before 0.5.5. Nobody has complained; it is a separate change.

**Our own pages had a rule in the way.** `dev/page.css` puts `time + span` across both columns, outside any layer, so it beats the kit's. The patch removes it. The frame's log then starts its words 8 px further in.

**What stays the page's fault.** Bare words, with no element round them, cannot be selected and still fall into the mark's column. A button outside the words no longer widens the time, but is stretched across the column.

**Edits, in order.** `git apply --include='*/log.*' --include=specs.md --include=dev/page.css specs/006-next-key/elements/news.patch`

1. `dev/page.css`, the rule out. `dev/log.html`: a line without a mark and one with a path, in the narrow box. Both look wrong until the rule is written.
2. `src/components/log.css`.
3. `src/components/log.md`, and one sentence in `specs.md`.
4. By hand, a line in `CHANGELOG.md`.

Leave alone the tokens, the drawing and `dev/page.js`, whose lines need no change.

**Proof and exit.** The probe expects one edge for marked and unmarked lines, in both directions, and a path that stays in its box. The controls are a fully marked log, which must not move, and the time, which must stay whole. It also follows the end in the shell's pane: opened for the first time, closed and opened five times, and with a reader who has gone up. It keeps its own copy of the document's script, so a change to one must go into the other. Stop when `--built` and `pnpm test` pass. To back out, revert.

Unknown: whether a listener is told that this is a list. [WebKit's source](https://github.com/WebKit/WebKit/blob/main/Source/WebCore/accessibility/AccessibilityNodeObject.cpp#L425) makes a list without markers a plain group, unless it is in a `nav` or says `role="list"` (read, not heard). The chips and the avatars share the question. It is one decision for all of them, after VoiceOver has been heard; do not add the role here alone.
