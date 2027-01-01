# Link

The native `<a>` with an `href`: words that take the person to another page, or to a place in one. An `a` with no `href` is no link to the platform, and stays text.

**When not.** For something to do, such as Save or Delete: that is a [button](./button.md), however it is drawn. To swap one passage of the page for another, with no address of its own: [tabs](./tabs.md). A choice that a form sends is a [radio button](./choice.md).

In plain HTML, with what was tried: [link, tab or radio button](https://codeberg.org/egildo/insufferable/src/branch/main/docs/recipes/link-tab-or-radio.md) and [changing pages without loading them](https://codeberg.org/egildo/insufferable/src/branch/main/docs/recipes/a-page-changed-by-script.md).

```html
<p>A quince is the fruit of <a href="/cydonia">Cydonia oblonga</a>.</p>
```

Its page is [`dev/link.html`](../../dev/link.html), which links back here.

## Writes

None. The stylesheet draws the link, and nothing sets an attribute or a property on it.

## Reads

- **`href`,** through `:any-link`: an `a` without one is not drawn.
- **`aria-current`,** with any value but `false` or none at all: the link to where the reader already is. In a site's menu it is `page`, in a series of steps `step`. The page writes it, on one link of each set.

  ```html
  <nav aria-label="Site"><a href="/pantry">Pantry</a> <a href="/harvest" aria-current="page">Harvest</a></nav>
  ```

- **No class.** Its font is the text's around it, so a link looks the part in a heading as in small print.
- **The platform's own states:** `:hover` and `:focus-visible`. **Visited** has no colour of its own: the platform lets a page change only a visited link's colour, and a tool rarely needs it.
- **The tokens:** the group `ins.link`, in `tokens/link.tokens.json`, and nothing outside it. Each of its tokens is an alias of a role or a scale.

## Sends

Nothing of its own. A link sends what the platform's link sends: `click`, and the navigation to its `href`.

## Default

**In the accent, always underlined.** The words are in the accent, `color.accent`, in the font of the text around them; the underline is `border.1` (1 px) thick and sits `border.2` (2 px) below the words. In dark the accent is 1.78:1 against the text around it, under the 3:1 colour alone would need, so the line is what sets a link apart.

## States

- **Under the pointer** (`:hover`) the strong accent, `color.accentStrong`, and the line thickens from `border.1` (1 px) to `border.2` (2 px), so the change is not the colour's alone.
- **Where the reader already is** (`aria-current`, `ins.link.here`), the words take the text colour, `color.text.1`, and `font.weight.medium` (500), and the line is `border.2` (2 px) thick. It still leads to its address and still says so with its line, so nothing more changes under the pointer. In a menu whose page takes the lines away, the colour and the weight are left. The breadcrumb and the pagination draw their own current page, and win.
- **In a `<mark>`** it takes the mark's own colour, also under the pointer, and keeps its line: the accent is chosen against the page, and in dark it is 1.93:1 on the browser's yellow.
- **Without `href`** it is not a link, and stays text.

## Keyboard

The platform's. Tab reaches it, and Enter follows it.

## Focus

From the keyboard (`:focus-visible`) the ring is the button's: an outline of `ring.width` (2 px) in `ring.color`, the accent, `ring.outset` (2 px) outside the words. The outline is always there and clear at rest, so focus changes only its colour.

## Right to left

Nothing of its own. The link runs with its sentence, and its underline follows the words.

## Contrast

The pairs it forms, in light and in dark, measured with `contrast` from `src/color.ts` on the colours the built stylesheet resolves. Those marked as gated are in the contrast gate, `src/color.ts`, which refuses a theme that breaks them.

| Pair | Owes | Light | Dark | |
|---|---|---|---|---|
| `accent` on `surface`, the link | 4.5 | 7.70 | 8.37 | gated |
| `accentStrong` on `surface`, under the pointer | 4.5 | 10.44 | 10.80 | gated |
| `accent` beside `text.1`, the colour alone | 3 | 2.20 | 1.78 | not gated: the underline sets the link apart |
| `accent` on `surface`, the focus ring | 3 | 7.70 | 8.37 | gated, at 4.5 |

## Without script

The same. A link is a native element drawn by a stylesheet.

## Not built

A link drawn as a button, a mark for a link that leaves the site.
