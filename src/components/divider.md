# Divider

The native `<hr>`, a thematic break: what follows it on the page is about something else.

```html
<hr>
```

Its page is [`dev/divider.html`](../../dev/divider.html), which links back here.

## Writes

None.

## Reads

- **`hr`,** by its name.
- **No class.** It has one look. A menu draws its own separator on its own `hr`, tighter: see [Menu](./menu.md).
- **The tokens:** the group `ins.divider`, in `tokens/divider.tokens.json`, and nothing outside it.

## Sends

None.

## Default

A line across in the line colour, `color.line`, at `border.1` (1 px), with `space.4` (21 px) above and below. The browser's inset border is cleared. A divider that follows another with nothing between them draws no line and takes no room, so two in a row, as when what stood between them is gone, are one line.

## States

None.

## Keyboard

None. A divider is not a control.

## Focus

None.

## Right to left

Nothing of its own: a line across reads the same both ways.

## Contrast

None owed. The line, `line` on `surface`, is 1.28 in light and 1.68 in dark: a thematic break is a pause in the text, announced by the `hr`'s own role, and nothing a reader needs is carried by the line alone.

## Without script

The same.

## Not built

A vertical divider, a divider with a label in it.
