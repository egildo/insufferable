# Dialog

The native `<dialog>`, with a header, a body and a footer. There is no custom element and no insufferable command: whether a dialog is open is the platform's.

```html
<button commandfor="edit" command="show-modal">Edit the recipe</button>
<dialog id="edit" aria-labelledby="edit-title">
  <header>
    <h2 id="edit-title">Edit the recipe</h2>
    <button class="plain" aria-label="Close" commandfor="edit" command="close"><insufferable-icon name="x"></insufferable-icon></button>
  </header>
  <label>Title <input name="title"></label>
  <form method="dialog">
    <footer>
      <button value="cancel" class="plain">Cancel</button>
      <button value="save" class="solid">Save</button>
    </footer>
  </form>
</dialog>
```

- **Opened and closed by the platform's own commands:** `show-modal`, `show` for one that is not modal, `close`, `request-close`. Escape closes a modal one.
- **An app that wants to know** listens for `close` in the capture phase, as it hears `toggle`, and reads `returnValue`: the value of the form's button that closed it.
- **Open,** it lays out what it holds in one column, on the raised surface, `ins.size.measure.3` wide (521) unless the window is narrower, its children spaced by its gap and keeping no margin of their own; it scrolls when it is too tall. Modal, it lays `ins.color.shade` over the page (`::backdrop`).
- **The parts.** A `<header>` holds the title and, at the end, the button that closes it (`ins.dialog.header`). The body is whatever else is in it. A `<footer>` holds the actions at the end, the main one last (`ins.dialog.footer`); it may sit in a `<form method="dialog">`, whose buttons close the dialog with their `value`.
- **Widths.** `class="small"` is `ins.size.measure.2` (322), `class="large"` `ins.size.measure.4` (610).
- **An alert,** `role="alertdialog"`: one that must be answered, a confirmation. It takes a bar at the start in the danger (`ins.dialogAlert`), and its header has no close button, so Escape and the footer's buttons are the ways out. It is named by `aria-labelledby` and described by `aria-describedby`.
- **Not modal,** opened by `show`: no shade, the page stays usable behind it, and it floats on the raised shadow (`ins.dialogFloating`, the `:not(:modal)` state).
- **The drawer** is this dialog pinned to an edge, and shares its header, body and footer.

Not built: dialogs stacked one over another, a wizard with steps, a dialog that is dragged or resized.
