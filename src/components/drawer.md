# Drawer

The native `<dialog class="drawer">`, pinned to the end edge of the window and as tall as it, for looking at or changing something, such as filters or settings, and then leaving. It is plain HTML, with no element or script of ours: the browser opens and closes it, as any dialog.

**When not.** For a panel used together with the page, such as an inspector beside its list: that is an `<aside>`, or a [pane of the shell](./shell.md). A drawer opened by `show()` does not serve there: it covers the end of every row, ignores Escape and scrolls away. A question is a [dialog](./dialog.md).

In plain HTML, with what was tried: [sidebar, drawer or dialog](https://codeberg.org/egildo/insufferable/src/branch/main/docs/recipes/sidebar-drawer-or-dialog.md) and [filters beside a list](https://codeberg.org/egildo/insufferable/src/branch/main/docs/recipes/filters-beside-a-list.md).

```html
<button type="button" commandfor="filters" command="show-modal">Filters</button>
<dialog id="filters" class="drawer" aria-labelledby="filters-title">
  <header>
    <h2 id="filters-title">Filters</h2>
    <button type="button" class="plain" aria-label="Close" commandfor="filters" command="close"><insufferable-icon name="x"></insufferable-icon></button>
  </header>
</dialog>
```

- **`class="start"`** pins it to the other edge. Right to left turns both.
- **The dialog's surface** (`ins.drawer`, with the dialog's header, body and footer): raised, a hairline on the edge that faces the page, no shadow of its own, `size.measure.2` (322 px) wide or the window's width if that is less, the dialog's padding and gap. On a phone its sides take less room, `ins.drawer.phone.paddingInline`, `space.4` (21 px), as a dialog's do, and as there a long word breaks and a long button takes a second line. Modal, it lays `ins.color.shade` over the page.
- **One elevation with the dialog.** The same raised surface and line, the same shade, `ins.color.shade`, while it is modal, and the raised shadow only while it is not (the dialog's `:not(:modal)` state, which it takes); the drawer's own shadow is gone, since under the shade it was a second edge on a modal one.
- **It scrolls** when what it holds is taller than the window, and its header and its footer stay in view, stuck to the window's top and bottom, as a dialog's do, and as there they scroll with the rest in a low window.
- **It slides in from its edge and out again,** and the shade fades with it, in `motion.slow` (377 ms), eased by `ins.motion.ease`, from `@starting-style` and with `transition-behavior: allow-discrete`, so the platform keeps it drawn until it has left. That last part is Chromium's alone: Firefox and WebKit draw the way in, and on closing the drawer is gone at once. Where motion is reduced it simply appears.
- **Its actions do what they say.** The drawer closes, and nothing else. In a `form method="dialog"`, `type="reset"` puts the fields back and leaves it open, and a submit button closes it.
- **Not built:** a drawer from the top or the bottom (a sheet: the shell draws one at a phone's width), a drawer that is resized, and one that is pushed in beside the page.
