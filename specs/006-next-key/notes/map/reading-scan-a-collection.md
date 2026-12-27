# Finding one recipe among forty

Probe: [`reading-scan-a-collection.mjs`](../../probes/reading-scan-a-collection.mjs). "Three engines" are Playwright's Chromium 153, Firefox 155 and WebKit 26.6.

## The answer

The fact that decides is whether the item holds a second thing to act on. If it does, only the title can be the link, since a link may not contain buttons; if it does not, a whole-item link is allowed, at the price of a long name and unselectable words. The present card is enough with `ul` > `li` > `article.card` (the app removes the bullets), which is drawn and counted but does not join.

## What I saw

| Markup | Drawn as cards | Joins | List and count in Chromium's tree |
| --- | --- | --- | --- |
| `ul` of links | no | no | yes |
| `div.cards` > `article.card` | yes | yes | no, six articles |
| `ul.cards` > `li.card` | no | no | yes |
| `ul.cards` > `li` > `article.card` | yes | no | yes |
| `div.cards role=list` > `div.card role=listitem` | yes | yes | yes |

- **observed** (drawing in three engines, tree in Chromium): the table. `list-style: none` did not remove the list in Chromium, inside `nav` or outside.
- **read**: WebKit [drops list meaning on purpose](https://bugs.webkit.org/show_bug.cgi?id=170179) when every visible sign of the list is removed, and `role="list"` restores it (James Craig, 2018). Lists inside `nav` [keep it](https://www.scottohara.me/blog/2019/01/12/lists-and-safari.html) (Scott O'Hara, updated January 2023).
- **read**: `article` [may not be a `listitem`](https://www.w3.org/TR/html-aria/#el-article), hence the last row's `div`.
- **read**: `a` [may not contain](https://html.spec.whatwg.org/multipage/text-level-semantics.html#the-a-element) interactive content, another `a`, or anything with `tabindex`.

| With forty items | Whole item in `a` | Title link stretched, two buttons raised |
| --- | --- | --- |
| Link's name | title, picture's `alt`, line and tag, run together | title |
| Tab stops | 40 | 120 |
| Modified click on the picture | new tab | new tab |
| Dragging or double-clicking a word | selects nothing | selects nothing |

- **observed** (three engines): the table. Double click followed the link. In WebKit dragging followed it too.
- **observed**: without a stretched link over the words, or with the line raised above it, both gestures selected the word. A modified click there opened nothing. A raised area no longer opens it (**reasoned**).
- **observed**: a button forced inside the whole link pressed and also navigated. Stretched buttons left unraised lost the mouse press to the link, though Enter still worked.
- **observed**: two "Share" buttons are identical. `aria-describedby` adds a description and leaves the names identical. `aria-labelledby="own-id title-id author-id"` gives "Share Quince paste by Paola", from page text.
- **read**: a list item counts as [a link's context](https://www.w3.org/WAI/WCAG22/Understanding/link-purpose-in-context.html), so an author in the same `li` helps tell two "Quince paste" links apart.

**A name of 89 characters at 320 px**

- **observed**: wrapped, it takes 4 lines, and 9 with the root font at 200%. No sideways scroll.
- **observed**: an ellipsis on the link alone does not cut inside `.card`. The page grows to about 884 px wide. With `min-inline-size: 0` on the heading it cuts, showing 30% of the name, or 13% at 200%.
- **observed**: the tree keeps the whole name. Focus does not reveal it. An emulated tap follows the link.
- **read**: HTML [discourages relying on `title`](https://html.spec.whatwg.org/multipage/dom.html#the-title-attribute), which touch and keyboard users often cannot reach.

**The place with no items**

The four sentences differ in their action: make one, clear the search, ask for access, try again. "Nothing yet" and "not allowed" are known at page load, "nothing matches" after typing, "did not load" after a request (**reasoned**).

- **observed**: `section.empty` writes all four; named by its heading, each becomes a `region`. A bare paragraph gives neither.
- **reasoned**: the two that arrive late need announcing (another family). The last two must not say there are no recipes.
- **observed**: `h2`, `h3` and `h4` are drawn in the text colour at their own sizes. `h5` and `h6` take the quiet colour of the words.

**The feed pattern**: **read**: it is for [lists that load more while a screen reader reads](https://www.w3.org/WAI/ARIA/apg/patterns/feed/). Forty recipes already on the page are not that job (**reasoned**).

## What surprised me

- `li.card`, the plainest meaningful markup, is not drawn.
- A plain list of links is counted and has short names and 40 stops. It beats the joined cards of `dev/card.html`'s markup on counting.

## What I could not settle

- What current Safari with VoiceOver does with a bulletless list whose items are bordered cards. An installed Safari would settle it.
- What any screen reader says for the count.
- The right-click and long-press menus over a stretched link.
