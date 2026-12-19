# Empty state

A place that has nothing in it yet: `<section class="empty">`, or a `<div class="empty">`.

```html
<section class="empty" aria-labelledby="none">
  <insufferable-icon name="inbox"></insufferable-icon>
  <h2 id="none">No recipes yet</h2>
  <p>Write down the first one, or bring them in from a file.</p>
  <button class="solid">New recipe</button>
</section>
```

- **An icon, a heading, words and the action that fills the place,** each of them optional, centred in a dashed hairline (`ins.empty`). The words are quieter, the heading in the text colour. Its children are spaced by its gap and keep no margin of their own.
- **The dashed line says the place is waiting,** where the card's solid one says it holds something.
- **A place that stands for a region** is named by its heading, `aria-labelledby`.
- **The words are the app's.** The element ships none.

Not built: sizes, a smaller one for a pane and a larger one for a page.
