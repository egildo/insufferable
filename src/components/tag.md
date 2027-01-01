# Tag

A word or two beside a name that say what kind of thing it is: `<small class="tag">`. Small capitals in an outline.

**When not.** For something to press, use a [button](./button.md). For a value that the person can take away, use [chips](./chips.md). For how something went, such as synced or failed, use a [status](./status.md), which has a shape as well as a colour.

```html
<code>cliente</code> <small class="tag">String</small>
```

Its page is [`dev/tag.html`](../../dev/tag.html), which links back here.

## Writes

None.

## Reads

- **`small` with the class `tag`.** It has no variant.
- **The tokens:** the group `ins.tag`, in `tokens/tag.tokens.json`, and nothing outside it.

## Sends

None.

## Default

Its words in the quieter text colour, `color.text.2`, in an outline and not on a fill: a hairline of `color.line` at `border.1` (1 px) on a clear ground, `color.clear`, so that a tag classifies the name beside it and does not ask to be read first, and, on any ground it is put, takes that ground. Its ends are round, `radius.round`, and it is padded `space.2` (8 px) along the line. The words are in the tag's text style, `typography.caps`: `font.size.xs` (11 px), semibold, tracked `font.letterSpacing.wide` (0.5 px). The capitals are the stylesheet's, `text-transform`, so the source keeps the text as it reads. A browser may still hand the capitals to assistive technology and to a copied selection, so nothing should depend on the word being spoken or pasted as it was written. The W3C typography type has no member for the case, so it is not a token.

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
| `text.2` on `surface`, its words | 4.5 | 4.96 | 6.73 | gated |
| `text.2` on `raised`, its words | 4.5 | 5.05 | 5.34 | gated |
| `text.2` on `fill`, its words in a hovered row | 4.5 | 4.67 | 5.34 | gated |
| `text.2` on `accentTint`, its words in a checked row | 4.5 | 4.79 | 6.43 | gated |
| `line` on `surface`, its outline | none | 1.28 | 1.68 | an ornament: the words carry the meaning |

A tag does not go in a solid button, nor in a toggle: on `ink`, and on the `accent` of a pressed toggle, its grey falls far under 4.5. In an outlined or a plain button it falls to 3.86 in light and 4.01 in dark while the button is held down.

## Without script

The same.

## Not built

Tags in colours, and a tag that removes itself.
