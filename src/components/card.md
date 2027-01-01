# Card

A surface that sets apart one thing with what belongs to it, such as a recipe's title, words and buttons: `<section class="card">`, `<article class="card">`, or a `<div>`.

**When not.** To make a whole block something to press: a card is not a link or a button, so make its title the link. For a warning or an aside in the text, use a [callout](./callout.md). A card round every section of a page adds boxes and no order: headings give that.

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
- **Which element.** One of many of a kind is an `<article>`. A part of the page that you would list in its contents is a `<section>`, named by its heading with `aria-labelledby`. Anything else is a `<div>`. Where it matters how many there are, put each card in the item of a list, `<ul>`, `<li>`, `<article class="card">`: the items are counted, and the cards do not join. The list's bullets, indent and margin, and the space between its items, are the page's own CSS; with the bullets gone it writes `role="list"` too, since WebKit does not count a list without them.
- **The title is a heading,** of whatever level the page needs.
- **The title is the link.** When it has something else to press, only its title can be the link, since a button may not stand inside one; and forty buttons called “Share” need forty names, each made of its own word and the title:

```html
<article class="card" aria-labelledby="paste">
  <h2 id="paste"><a href="/recipes/paste">Quince paste</a></h2>
  <p>Set hard, cut in squares.</p>
  <p><button type="button" id="share-paste" aria-labelledby="share-paste paste">Share</button></p>
</article>
```

Not built: a card that is itself a link or a button, which is the app's to compose.
