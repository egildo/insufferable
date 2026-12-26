# Dialog

The native `<dialog>`, with a header, a body and a footer, for what must be read or answered before going on. There is no custom element and no insufferable command: whether a dialog is open is the platform's.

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

- **The parts.** A `<header>` holds the title and, at the end, the button that closes it. The body is whatever else is in it. A `<footer>` holds the actions at the end, the main one last; it may sit in a `<form method="dialog">`, whose buttons close the dialog with their `value`.
- **The drawer** is this dialog pinned to an edge, and shares its header, body and footer: see [Drawer](./drawer.md).

Its page is [`dev/dialog.html`](../../dev/dialog.html), which links back here.

## Writes

None. The platform sets `open` and `returnValue`; the stylesheet only reads.

## Reads

- **The variant, as its class:** a readable line wide by default; `small` for a question with a short answer, `size.measure.2` (322 px) wide; `large` for what needs room across, a table or a form in two columns, `size.measure.4` (610 px) wide.

  ```html
  <dialog class="small" aria-labelledby="ask-title">…</dialog>
  ```

- **`role="alertdialog"`:** one that must be answered, a confirmation. It takes a bar at the start in the danger, `color.danger` at `border.2` (2 px), and its header has no close button, so Escape and the footer's buttons are the ways out. It is named by `aria-labelledby` and described by `aria-describedby`.
- **Whether it is modal,** `:modal` and `:not(:modal)`, the platform's: not modal, it floats on the raised shadow, `shadow.raised`.
- **`[open]`,** under which it lays out what it holds in one column.
- **Its children:** `header`, `footer`, and `form` with a `footer` inside.
- **`::backdrop`,** the shade behind a modal one.
- **The tokens:** the group `ins.dialog`, in `tokens/dialog.tokens.json`, with its parts `ins.dialog.header`, `ins.dialog.footer`, `ins.dialog.backdrop`, the widths `ins.dialog.small` and `ins.dialog.large`, `ins.dialog.alert` and `ins.dialog.floating`.

## Sends

What the platform's dialog sends: `close`, after it closes, with `returnValue`, the value of the form's button that closed it; and `cancel`, before Escape or a `request-close` command closes it, which the app may cancel to keep it open. Neither bubbles: an app hears them at the root in the capture phase, as it hears `toggle`.

It answers the platform's commands: `show-modal`, `close` and `request-close`. The platform has no command that opens a dialog without making it modal; an app that wants one calls `show()`, from a command of its own, as the page does with `--show`.

## Default

Closed, nothing shows. Open, it lays out what it holds in one column, its children spaced by `space.3` (13 px) and keeping no margin of their own, on the raised surface, `color.raised`, in the text colour, `color.text.1`. Its edge is `color.line` at `border.1` (1 px), its corners `radius.2` (13 px), its padding `space.5` (34 px), and it is `size.measure.3` (521 px) wide unless the window is narrower; it scrolls when it is too tall, and then its header and its footer stay in view: each sticks to its edge of the dialog, takes the padding into its own box, at the sides too, so that it covers what scrolls beneath, a focus ring included, on the dialog's own ground, and what the keyboard reaches is scrolled clear of them by twice the padding. A form round the footer, or round the body and the footer, takes no box of its own, and hands the dialog's ground on to the footer. The header's title and close button are `space.3` (13 px) apart, the footer's buttons `space.2` (8 px), one step tighter, so that they read as one set of choices.

## States

- **Modal,** opened by `show-modal`: the platform lays the shade, `color.shade`, over the page (`::backdrop`), and the page behind is out of reach.
- **Not modal,** opened by `show()`: no shade, the page stays usable behind it, and it floats on `shadow.raised` (`ins.dialog.floating`, the `:not(:modal)` state).
- **Closed,** by a `close` or `request-close` command, by a button of its `form method="dialog"`, or, when modal, by Escape.

## Keyboard

The platform's. Escape closes a modal dialog, sending `cancel` and then `close`. While a modal dialog is open the page behind it is inert, so Tab moves only among the dialog's controls.

## Focus

The platform's. Opened, it moves the focus into the dialog, to the first control that can take it or to the one marked `autofocus`; closed, it hands the focus back to what had it before. The controls inside draw their own rings.

## Right to left

Nothing of its own. The header's close button and the footer's actions sit at the end, on the left; an alert's bar is at the start, on the right; padding and borders are logical.

## Contrast

The pairs it forms, in light and in dark, measured on the hex values of the built stylesheet with `contrast` from `src/color.ts`. Those marked as gated are in the contrast gate, `src/color.ts`, which refuses a theme that breaks them.

| Pair | Owes | Light | Dark | |
|---|---|---|---|---|
| `text.1` on `raised`, its text | 4.5 | 17.22 | 11.81 | gated |
| `danger` on `raised`, an alert's bar | 3 | 5.71 | 5.71 | gated, at 4.5 |

The edge, `line` on `raised`, owes nothing: a modal dialog stands off the page on the shade, and one that is not modal on its shadow. The buttons and fields inside owe what they owe on their own pages.

## Without script

The same. The commands are attributes the platform reads, and a form with `method="dialog"` closes the dialog by itself; no script of the kit is involved. A dialog that is not modal is the exception: only script opens one, by `show()`.

## Not built

Dialogs stacked one over another, a wizard with steps, a dialog that is dragged or resized.
