# Divider

The native `<hr>`, a thematic break: what follows it on the page is about something else.

**When not.** For a line or a space that is only for looks, write CSS, such as `margin` or `border`: an `<hr>` says that the subject changes. Where what follows has a name, write a heading.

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

A line across in the line colour, `color.line`, at `border.1` (1 px), with `space.4` (21 px) above and below. It runs the width of what holds it, in a grid and in a flex column too. The browser's inset border is cleared, and so are the auto margins by which it centres the line; an app that wants a short line in the middle writes `margin-inline: auto` with its length. A divider that follows another with nothing between them is not drawn, so two in a row, as when what stood between them is gone, are one line in one line's room. A part that is only hidden still stands between them: hide its line with it.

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

A divider with a label in it, and a vertical divider: in a row, as in a toolbar, an `hr` draws nothing and pushes nothing aside. An app that wants an upright line there draws it in its own sheet; one that wants what follows at the far end writes `margin-inline-start: auto` on it.

```css
insufferable-toolbar > hr {
  align-self: stretch;
  margin: var(--ins-space-1);
  border: 0;
  border-inline-start: var(--ins-border-1) solid var(--ins-color-line);
}
```
