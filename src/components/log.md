# Log

The lines of something that happened, in order: `<ol class="log">`, each line a `<time datetime>`, a status and what happened, in the small style.

```html
<ol class="log">
  <li><time datetime="10:42">10:42</time> <small class="status ok">Done</small> <span>Printed 2 pages</span></li>
</ol>
```

- **The lines share one grid,** so the times and the dots line up; the times are in the monospace, with tabular figures.
- **An ordered list,** since the order is the meaning.

Not built: a log that follows new lines as they come (`role="log"` on a live region), which is the app's to add.
