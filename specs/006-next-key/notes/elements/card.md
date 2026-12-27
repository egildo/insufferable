# Card: one word in the selector?

## The answer

`ul` > `li` > `article.card` gives everything a person notices except the joining. `li` in the selector gives that to `li.card` and changes no page I found, but the app still removes the list's indent. Keep if joining is only for lists like the studio's rules; change if a counted list should join without roles or rules written by hand.

Probe: [`element-card.mjs`](../../probes/element-card.mjs). Three engines: Playwright's Chromium 153, Firefox 155, WebKit 26.6.

## What I saw

| Markup | Shipped: drawn, joins | With `li` on a copy | List, items, articles in Chromium's tree |
| --- | --- | --- | --- |
| `div.cards` > `article.card` | yes, yes | same | 0, 0, 3 |
| `ul.cards` > `li` > `article.card` | yes, no | same | 1, 3, 3 |
| `ul.cards` > `li.card` | no, no | yes, yes | 1, 3, 0 |
| `ul` with a gap > `li.card` | no, no | yes, no | 1, 3, 0 |

- **observed** (three engines; tree in Chromium only): the table. `list-style: none` kept the items.
- **observed**: a `ul` brings 40px of indent and 16px of margin. `li.card` has no marker, being `display: grid`; `li` > `article` shows bullets.
- **observed**: in a grid, `.cards` squares the corners of side-by-side cards and shifts them 1px, as the [ruling on joining](../../../../decisions.md) expects. A 200px pane holds all four.
- **observed**: two rules of the app's own also join `li` > `article.card`; list roles on `div`s are [the other route](../map/reading-scan-a-collection.md).
- **read**: WebKit [drops list meaning on purpose](https://bugs.webkit.org/show_bug.cgi?id=170179) when the visible signs go; lists in `nav` [keep it](https://www.scottohara.me/blog/2019/01/12/lists-and-safari.html) (2023). Today's Safari is **unknown**.

**Where the selector is spelled.** Four times, all in `src/components/card.css`, and nowhere else in source or tests.

```css
:is(section, article, aside, div).card {                                /* line 17 */
  .cards > &:has(+ :is(section, article, aside, div).card) {            /* line 27 */
  .cards > :is(section, article, aside, div).card + & {                 /* line 32 */
:is(section, article, aside, div).card + :is(hgroup, h1, h2, h3, h4, h5, h6) {  /* line 39 */
```

Each would take `li`; `card.css`'s head comment and `card.md`'s first line name the elements too.

**Harm, and the tools.** **observed**: no `li` in `dev/`, `examples/` or the tools has the class. One that did, in chips, a tree or pagination, would get the card's padding or surface. practical-pig (kit 0.5.1) means by "card" a box for one result that folds (`details.card.dec`) and a welcome panel (`section.card`). giufa means an item on its timeline, a `button` it draws itself, which `li` cannot touch. The kit's pages mean a surface. BelType's and Lazeby's `.card` pages do not load the kit.

**`details.card`.** **observed** (three engines, 0.5.5): a bare `details` already has an edge, from the disclosure stylesheet. With `details` in the card selector the paragraphs inside close from 16px apart to 0: the card zeroes their margins and its gap does not reach the folding part. Keep it out.

**What kind of thing a card is.**

- **observed** (Chromium, twelve cards): `section` named by its heading gives 12 regions; unnamed, none. `article` gives 12 articles, `li` 12 items, `div` nothing.
- **read**: HTML says `article` is [complete on its own](https://html.spec.whatwg.org/multipage/sections.html#the-article-element), and `section` belongs where an [outline would list it](https://html.spec.whatwg.org/multipage/sections.html#the-section-element). HTML-ARIA lets an [`article`](https://www.w3.org/TR/html-aria/#el-article) be no `listitem`, and a [`div`](https://www.w3.org/TR/html-aria/#el-div) take no name.
- **The sentence for a writer** (**reasoned**): ask whether it is one of many of a kind. If so it is an `article`, or an `li` when "how many" matters; a part of the page you would list in its contents is a `section`; the rest is a `div`.
- **observed** (three engines): `h1` to `h6` in a card all lose their margin and keep the same gap; a heading after a card gets 13px at every level. Nothing assumes `h2`.

**Which part is the link.** The candidate for `card.md` (one item of two):

```html
<ul>
  <li><article class="card">
    <h2 id="paste"><a href="#paste">Quince paste</a></h2>
    <p>Set hard, cut in squares.</p>
    <p><button type="button" id="share-paste" aria-labelledby="share-paste paste">Share</button></p>
  </article></li>
</ul>
```

- **observed** (part 3 of the probe): the buttons are named "Share Quince paste" and "Share Quince jelly" (Chromium); in a form they send nothing (three engines). Without `type` they submit. The two buttons in `dev/card.html` have none.

## The price

| Choice | Who pays, and what |
| --- | --- |
| Keep | the writer who wants `li.card` gets a bare list; a joined, counted list needs roles or two rules |
| `li` in the four places | the kit: four lines, two sentences; the app still writes the list reset |
| also a reset for `ul.cards` | one more rule, and the WebKit question becomes the kit's |

## What surprised me

The one word is not enough for the plain markup: the joined list still starts 40px in. And the kit does draw practical-pig's `details`.

## What I could not settle

What Safari with VoiceOver says of these lists. Noted only: the script in `dev/card.html` removes a chip and names no next place for the focus.
