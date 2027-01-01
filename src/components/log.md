# Log

The lines of something that happened, in order: `<ol class="log">`, each line a `<time datetime>`, a status if it has one, and what happened, in the small style.

**When not.** To tell somebody what has just happened: say it once, in a sentence in a `role="status"`, or in a [callout](./callout.md) if they need it for a later step, and let the log keep the history. To compare or sort facts in columns, use a [table](./table.md).

In plain HTML, with what was tried: [where a message goes](https://codeberg.org/egildo/insufferable/src/branch/main/docs/recipes/where-a-message-goes.md).

```html
<ol class="log">
  <li><time datetime="10:42">10:42</time> <small class="status ok">Done</small> <span>Printed 2 pages</span></li>
</ol>
```

- **The lines share one grid,** so the times and the dots line up; the times are in the monospace, with tabular figures.
- **An ordered list,** since the order is the meaning.
- **What happened is in one element,** a `<span>`, with any link, code or button inside it. It stands in its own column, with a mark before it or without. Bare words cannot be placed, and fall into the mark's column.
- **The mark is for how it went.** `ok`, `warn`, `danger`, `off`, each with its word inside. A line that only records something, "Mira noted Quince jelly", has none.
- **A log read on another day says the date,** in its words and in `datetime`: `<time datetime="2026-12-25T17:05+01:00">25 Dec, 17:05</time>`.

## A log that grows

The app adds the lines. The log is not live by itself, and seldom should be.

In a box that scrolls, the role goes on the box and not on the `ol`, which would stop being a list. `aria-live="off"` keeps it quiet, and `tabindex="0"` lets a keyboard reach it in every browser.

```html
<div id="run" role="log" aria-live="off" aria-label="Print run" tabindex="0"><ol class="log"></ol></div>
```

It follows its end, unless the reader has gone up to read:

```js
const box = document.getElementById('run'); // the element that scrolls
let atEnd = true, last = 0;
box.style.overflowAnchor = 'none'; // a line the app takes from the head must not read as the reader going up
const follow = () => {
  // A line can land before the scroll event that says the reader went up, so look first.
  if (box.clientHeight && box.scrollTop < last && box.scrollHeight - box.scrollTop - box.clientHeight >= 2) atEnd = false;
  if (atEnd) { box.scrollTop = box.scrollHeight; if (box.clientHeight) last = box.scrollTop; }
};
box.addEventListener('scroll', () => {
  const end = box.scrollHeight - box.scrollTop - box.clientHeight < 2;
  atEnd = end || (atEnd && box.scrollTop >= last); // only going up stops it
  last = box.scrollTop;
  box.style.overflowAnchor = atEnd ? 'none' : ''; // whoever has gone up keeps their line
});
const size = new ResizeObserver(follow);
size.observe(box); // a box that was closed cannot scroll: it catches up as it opens
size.observe(box.querySelector('.log')); // and lines grow by themselves, as the web font arrives
// and after each line the app adds: follow()
```

In a pane of the shell, the pane is what scrolls: `box` is the pane, and the `tabindex` goes on it. The role stays on a `<div>` round the `ol`, since an `<aside>` may not be a log.

Not built: the following of the end, and any live announcement, which are the app's.
