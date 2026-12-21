# Card

A surface that holds its own content: `<section class="card">`, `<article class="card">`, or a `<div>`.

```html
<article class="card" aria-labelledby="quince">
  <h2 id="quince">Quince paste</h2>
  <p>Hard and sour raw, rose-red cooked.</p>
</article>
```

- **The raised colour with a hairline** (`ins.card`, and `ins.card.adjoining` for the joined corners), no shadow: the shadow belongs to what floats, the menu and the dialog.
- **Its children are spaced by the card's gap** and keep no margin of their own, so a heading, a paragraph and a row of buttons sit the same way in any card.
- **Cards in a list share one rule, when the list asks:** `class="cards"` on their parent. There a card directly after another lies over its lower edge by one border width, and the corners where they meet are square, so a list of rules reads as one list and not as a doubled line. Anywhere else, in a grid or a row with a gap, every card keeps all its edges and its corners. The parent's gap is the app's: a list that joins has none.
- **A heading after a card keeps a gap** (`ins.card.followed`), since the card's own children carry no margin to leave one.
- **A card that stands for a region** is named by its heading, `aria-labelledby`.
- **Not interactive.** A card that is a link or a button is a link or a button that holds a card's content; that is the app's.

Not built: a card that is itself a link or a button, which is the app's to compose.
