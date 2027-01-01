# Kbd

The native `<kbd>`, drawn as a keycap: a key the reader presses, named in running text, in a button, a tooltip or a list of shortcuts. A chord is written as HTML writes it, a `kbd` that holds one `kbd` per key with the signs between them; only the keys inside are drawn, and the outer one is text. No class, no attribute and no script are involved.

**When not.** For text a reader types, a command or a search, though HTML writes that with `<kbd>` too: here a lone `<kbd>` is always drawn as a key. Write it in `<code>` when it is code, and otherwise as plain words in quotation marks.

In plain HTML, with what was tried: [focus and keys](https://codeberg.org/egildo/insufferable/src/branch/main/docs/recipes/focus-and-keys.md).

```html
<kbd>Esc</kbd>
<kbd><kbd>Ctrl</kbd>+<kbd>P</kbd></kbd>
```

**It only names a shortcut.** Writing a key beside a command does not make the key work: the app listens for it. The app also leaves it alone when `event.defaultPrevented` says an element has used it. A shortcut of a single letter, digit or sign can be [switched off or changed](https://www.w3.org/WAI/WCAG22/Understanding/character-key-shortcuts.html), or works only while its own part has the focus, since a person who dictates may type letters they never meant to press.

Its page is [`dev/kbd.html`](../../dev/kbd.html), which links back here.

## Writes

None. The stylesheet draws the key, and nothing sets an attribute or a property on it.

## Reads

- **Whether it holds a `kbd`.** A `kbd` that holds none is a key and is drawn, `kbd:not(:has(kbd))`; one that holds keys is a chord, draws no cap and takes the font of the text around it, `font: inherit`, in place of the browser's monospace, so the plus signs between the keys read in the surrounding face. It lays its keys and signs in a row, `display: inline-flex`, on one baseline, and the row wraps between them where the line is too short, `flex-wrap: wrap`.
- **No class.** A key has one shape, and no variant.
- **The tokens:** the group `ins.kbd`, in `tokens/kbd.tokens.json`, with the chord's own group `ins.kbd.chord` inside it, and nothing outside it. Each of its tokens is an alias of a role or a scale.

## Sends

Nothing. A key is text.

## Default

A keycap: the text colour, `color.text.1`, on the fill, `color.fill`, inside an edge of the strong line, `color.lineStrong`, at `border.1` (1 px) on three sides and `border.2` (2 px) below, as the key's own side seen from above, with corners of `radius.1` (8 px). Its legend is in the caption style, `typography.caption`, the interface face at `font.size.xs` (11 px) and medium weight, not the monospace: a key's legend is set in a sans face on the keyboard itself. The legend is centred on one line, with `space.1` (5 px) along the line on either side, and the cap is `size.icon` (21 px) wide and tall at least, so a single letter sits in a square. It sits on the baseline of the text around it. In a chord each key stands `space.1` (5 px) from the sign beside it, by the chord's own token `kbd.chord.gap`, so a cap does not touch the plus; the room is a gap of the chord, not a margin of the key, so a lone key in running text gains none.

## States

None. A key reads no attribute, and has no hover, press or focus of its own.

## Keyboard

None: a key is not reached by the keyboard. Inside a button it is part of the button's name.

## Focus

None.

## Right to left

Nothing of its own. Its padding and its edges are logical, the heavier edge is below in either direction, and a chord's keys follow the text's order, its row and its gap following the text's direction.

## Contrast

The pairs it forms, in light and in dark, as measured on the hex values of the built stylesheet with `contrast` from `src/color.ts`. Both are in the contrast gate, `src/color.ts`, which refuses a theme that breaks them; the gate held them for other elements before the keycap.

| Pair | Owes | Light | Dark | |
|---|---|---|---|---|
| `text.1` on `fill`, the legend on the cap | 4.5 | 15.93 | 11.81 | gated |
| `lineStrong` on `surface`, the edge on the page | 3 | 3.49 | 4.84 | gated |
| `lineStrong` on `fill`, the edge on the cap's own ground | 3 | 3.29 | 3.84 | not gated |

A key keeps its own colours wherever it sits: on a solid button's accent and in a tooltip, whose ground is the inverse of the page's, it is a cap of the page's scheme on that ground. A chord near the window's edge wraps between its keys, since its row wraps: in a tooltip, which is kept inside the window, a long chord falls to a second line and no key is cut. In a menu a key is at the end of its item, pulled in by the menu's own token so that it does not make the item taller.

## Without script

The same. A key is a native element drawn by a stylesheet.

## Not built

A key drawn pressed, a key that names a modifier by its symbol on one platform and its word on another, and the nested `kbd` that holds a `samp`, which HTML uses for a menu item echoed back: it is drawn as one key.
