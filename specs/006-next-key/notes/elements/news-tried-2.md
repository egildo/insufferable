# News, tried: toast with nothing to press, and log

## The answer

The toast plan works as written. The log's rule repairs all its cases on a bare page, but not on our own `dev/log.html`: a rule in `dev/page.css` beats it. The log document's script also holds a reader at the end of a fast stream in Chromium, where the recipe's lines let her leave.

## What I saw

All **observed**, in Chromium 153, Firefox 155 and WebKit 26.6. Both patches apply in order to a copy, it builds, and its 108 tests pass. The plan's probes [`element-toast.mjs`](../../probes/element-toast.mjs), [`element-news-lead.mjs`](../../probes/element-news-lead.mjs) and [`element-log.mjs`](../../probes/element-log.mjs) reproduce the failing cases.

**Toast** ([probe](../../probes/tried-news-toast.mjs)). On today's page the toast goes and takes the focus from Undo. On the patched `toast.html` and `index.html`, quick presses leave one message with nothing to press, in the window, gone six seconds after the last press. The exit's search finds no Undo, `danger` or plain button. The neighbours hold: **Keep mine** still puts its notice away, and the callout page shows the warning twice.

**Log, columns** ([probe](../../probes/tried-news-log.mjs)). With the built rule, lines with and without a mark share one edge and the path stays in. The shell pane's marked lines do not move.

**Log, our own pages** ([probe](../../probes/tried-news-log-2.mjs)). [`page.css`](../../../../dev/page.css) has `ol.log > li > time + span { grid-column: 2 / -1 }`, outside any layer. So on the patched `dev/log.html` the line without a mark still starts at 47 px and its neighbours at 63. Step 1's new line looks the same before and after. The frame's log does not move either, though the plan says it starts 8 px further in. With that rule taken out, all four lines start at 63, and the frame's log at 78. **The plan should delete the rule** and its comment.

**Log, following** (same two probes). In the shell's pane, at 1280 and at 390, the document's script does what it says: the pane opens at the end, catches up each time it reopens, and leaves a reader who has gone up in her place.

It fails when lines come fast. The reader turns the wheel five small steps during a stream. Times she got away, of ten:

| A line every | 16 ms | 33 ms | 100 ms |
| --- | --- | --- | --- |
| Chromium, document | **0** | 10 | 10 |
| Chromium, recipe | 10 | 10 | 10 |
| Firefox, document / recipe | 8 / 7 | 9 / 8 | 10 / 10 |
| WebKit, document / recipe | 0 / 2 | 0 / 0 | 10 / 10 |

**Reasoned:** `follow()` scrolls back before the scroll event has said that she moved. A repair I tried lets `follow()` look for itself:

```js
const follow = () => {
  if (box.clientHeight && box.scrollTop < last && box.scrollHeight - box.scrollTop - box.clientHeight >= 2) atEnd = false;
  if (atEnd) { box.scrollTop = box.scrollHeight; if (box.clientHeight) last = box.scrollTop; }
};
```

She then got away 10 and 10 times in Chromium, 6 and 9 in Firefox, 3 and 1 in WebKit, at 16 and 33 ms. The shrinking box and the closing pane still hold. `element-news-lead.mjs` has its own copy to change too.

## What I had to guess

- The snippet names `#run`. For a pane I made the pane `box`, appended to its `ol`, and called `follow()` after each line.
- The toast section asks for no line in `CHANGELOG.md`. I would write one.

## What surprised me

- The patched `toast.html` breaks its new document's first point. Its buttons are in view, and nothing else on the page says that the recipe was saved. A line beside the buttons would mend it.
- On `dev/properties.html`, pressing **Keep mine** throws in `dev/page.js` (`getElementById is not a function`). The notice still goes. The patches do not touch that.

## What I could not settle

- What a screen reader says when a toast replaces one with the same words.
- A real wheel, trackpad or finger against a fast stream. These are Playwright's wheel events.
- The repair on a log that drops its oldest lines as it grows.
