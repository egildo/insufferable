# Tag

A kind or a status beside a name: `<small class="tag">`. Small capitals on the fill.

```html
<code>cliente</code> <small class="tag">String</small>
```

- **Not a control.** A tag that does something is a button.

Its page is [`dev/tag.html`](../../dev/tag.html), which links back here.

## Writes

None.

## Reads

- **`small` with the class `tag`.** It has no variant.
- **The tokens:** the group `ins.tag`, in `tokens/tag.tokens.json`, and nothing outside it.

## Sends

None.

## Default

Its words on the fill, `color.fill`, in the text colour, `color.text.1`, its ends round, `radius.round`, padded `space.2` (8 px) along the line. The words are in the tag's text style, `typography.caps`: `font.size.xs` (11 px), semibold, tracked `font.letterSpacing.wide` (0.5 px). The capitals are the stylesheet's, `text-transform`, so the text is written as it reads and is spoken as written. The W3C typography type has no member for the case, so it is not a token.

## States

None.

## Keyboard

None.

## Focus

None.

## Right to left

Nothing of its own. A script with no capitals, as Arabic, is drawn as written.

## Contrast

The pairs it forms, in light and in dark, measured on the hex values of the built stylesheet with `contrast` from `src/color.ts`. Those marked as gated are in the contrast gate, `src/color.ts`, which refuses a theme that breaks them.

| Pair | Owes | Light | Dark | |
|---|---|---|---|---|
| `text.1` on `fill`, its words | 4.5 | 15.93 | 11.81 | gated |

## Without script

The same.

## Not built

Tags in colours, a tag that removes itself: a value that goes away is a chip.
