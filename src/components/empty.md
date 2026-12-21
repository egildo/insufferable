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
- **The words are the app's.** The element ships none; they are short: a heading of a few words, one line of explanation, one action.
- **It measures its own width.** It is a container (`container-type: inline-size`), and below 20rem, as a pane of 280 px is, its icon, its heading and its words take the sizes of a pane (`ins.empty.narrow`), where above it they take those of a page. The same markup serves both. Its words wrap wherever they must (`overflow-wrap: anywhere`), the action's label wraps within the box and the action never runs past its edge, and a paragraph that holds buttons wraps them among themselves.

Not built: sizes chosen by a class; the width decides. Its padding does not change with the width, since a box cannot query itself for its own padding.
