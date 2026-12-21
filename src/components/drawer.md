# Drawer

The native `<dialog class="drawer">`, pinned to the end edge of the window and as tall as it. There is no custom element and no insufferable command: whether it is open is the platform's, as for any dialog.

```html
<button commandfor="filters" command="show-modal">Filters</button>
<dialog id="filters" class="drawer" aria-labelledby="filters-title">
  <header>
    <h2 id="filters-title">Filters</h2>
    <button class="plain" aria-label="Close" commandfor="filters" command="close"><insufferable-icon name="x"></insufferable-icon></button>
  </header>
</dialog>
```

- **`class="start"`** pins it to the other edge. Right to left turns both.
- **The dialog's surface** (`ins.drawer`, with the dialog's header, body and footer): raised, a hairline on the edge that faces the page, no shadow of its own, `size.measure.2` (322 px) wide or the window's width if that is less, the dialog's padding and gap. Modal, it lays `ins.color.shade` over the page.
- **One elevation with the dialog.** The same raised surface and line, the same shade, `ins.color.shade`, while it is modal, and the raised shadow only while it is not (the dialog's `:not(:modal)` state, which it takes); the drawer's own shadow is gone, since under the shade it was a second edge on a modal one.
- **It scrolls** when what it holds is taller than the window, and its header and its footer stay in view, stuck to the window's top and bottom, as a dialog's do.
- **It slides in from its edge and out again,** and the shade fades with it, in `motion.slow` (377 ms), eased by `ins.motion.ease`, from `@starting-style` and with `transition-behavior: allow-discrete`, so the platform keeps it drawn until it has left. Where motion is reduced it simply appears.
- **A drawer that is not modal** is opened by the app's script, by `show()`, since the platform has no command that opens a dialog without making it modal, and has no shade. The same markup holds, but focus is not kept inside it: use it for a panel the page can be read beside.
- **Not built:** a drawer from the top or the bottom (a sheet: the shell draws one at a phone's width), a drawer that is resized, and one that is pushed in beside the page.
