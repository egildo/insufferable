# Card

A surface that holds its own content: `<section class="card">`, `<article class="card">`, or a `<div>`.

```html
<article class="card" aria-labelledby="quince">
  <h2 id="quince">Quince paste</h2>
  <p>Hard and sour raw, rose-red cooked.</p>
</article>
```

- **The raised colour with a hairline** (`ins.card`), no shadow: the shadow belongs to what floats, the menu and the dialog.
- **Its children are spaced by the card's gap** and keep no margin of their own, so a heading, a paragraph and a row of buttons sit the same way in any card.
- **A card that stands for a region** is named by its heading, `aria-labelledby`.
- **Not interactive.** A card that is a link or a button is a link or a button that holds a card's content; that is the app's.

Not built: a card that is itself a link or a button, which is the app's to compose.
