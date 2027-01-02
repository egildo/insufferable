# Dialog

The native `<dialog>`, with a header, a body and a footer, for what must be read or answered before going on. It is plain HTML, with no element or script of ours: the browser opens and closes it.

**When not.** For something small that may be left unanswered, such as a definition or a colour: that is a [popover](./popover.md). A panel used together with the page is an `<aside>`, or a [pane of the shell](./shell.md). Where the server can and should keep what was removed, do not ask first: remove it and offer it back.

In plain HTML, with what was tried: [sidebar, drawer or dialog](https://codeberg.org/egildo/insufferable/src/branch/main/docs/recipes/sidebar-drawer-or-dialog.md), [delete, with an undo or with a question](https://codeberg.org/egildo/insufferable/src/branch/main/docs/recipes/delete-or-undo.md) and [where the focus goes after something is removed](https://codeberg.org/egildo/insufferable/src/branch/main/docs/recipes/focus-after-removal.md).

```html
<button type="button" commandfor="edit" command="show-modal">Edit the recipe</button>
<dialog id="edit" aria-labelledby="edit-title">
  <header>
    <h2 id="edit-title">Edit the recipe</h2>
    <button type="button" class="plain" aria-label="Close" commandfor="edit" command="close"><insufferable-icon name="x"></insufferable-icon></button>
  </header>
  <form method="dialog">
    <label>Title <input name="title" autofocus></label>
    <footer>
      <button type="button" class="plain" commandfor="edit" command="close">Cancel</button>
      <button value="save" class="solid">Save</button>
    </footer>
  </form>
</dialog>
```

- **The parts.** A `<header>` holds the title and, at the end, the button that closes it. The title is a heading, `h1` to `h4`, of whatever level the page needs. The body is whatever else is in it. A `<footer>` holds the actions at the end, the main one last; it may sit in a `<form method="dialog">`, whose buttons close the dialog with their `value`.
- **The fields stand in that form,** or Enter in one does nothing and the form holds no answer. Enter presses the form's first submit button, so Cancel is a `type="button"` with the `close` command, and Save is the only one that submits.
- **Closing keeps what was typed,** by every way out: the dialog is hidden and not emptied. So a dialog that only holds words asks nothing when it closes. Ask when something is lost, name it in the title, say what goes in the text, and repeat the verb on the button: “Delete the Quince notebook?”, **Delete the notebook**. The other button takes `autofocus`, since a link in the text would come before it. A dialog longer than the window opens where its focus is, so there the title takes it, `<h2 tabindex="-1" autofocus>`, and the first lines are in view.
- **What a person must hear while it is open stands inside it.** A status line on the page behind is out of reach with the rest.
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
- **The tokens:** the group `ins.dialog`, in `tokens/dialog.tokens.json`, with its parts `ins.dialog.header`, `ins.dialog.footer`, `ins.dialog.backdrop` and `ins.dialog.button`, the widths `ins.dialog.small` and `ins.dialog.large`, `ins.dialog.alert`, `ins.dialog.floating` and `ins.dialog.phone`.

## Sends

What the platform's dialog sends: `close`, after it closes, with `returnValue`, the value of the form's button that closed it; `cancel`, before Escape or a `request-close` command closes it; and `beforetoggle` and `toggle`. None bubbles: an app hears them at the root in the capture phase.

- **`returnValue` lasts.** Escape gives no new one, nor does the `close` command of a button with no `value`, and after them the last answer may still be there. An app reads it at `close` and then clears it, `dialog.returnValue = ''`, or a question answered once is answered again by Escape.
- **`cancel` can be refused, but not every time:** a second Escape with nothing done between closes the dialog. The `close` command and the form's buttons ask nobody.

It answers the platform's commands: `show-modal`, `close` and `request-close`. No command calls `show()`; an app that wants a dialog that is not modal calls it, from a command of its own, as the page does with `--show`.

## Default

Closed, nothing shows. Open, it lays out what it holds in one column, its children spaced by `space.3` (13 px) and keeping no margin of their own, on the raised surface, `color.raised`, in the text colour, `color.text.1`. Its edge is `color.line` at `border.1` (1 px), its corners `radius.2` (13 px), its padding `space.5` (34 px), and `ins.dialog.phone.paddingInline`, `space.4` (21 px), at the sides in a window as narrow as a phone's, or the dialog's own padding where an app has set that smaller; and it is `size.measure.3` (521 px) wide unless the window is narrower; it scrolls when it is too tall, and then its header and its footer stay in view: each sticks to its edge of the dialog, takes the padding into its own box, at the sides too, so that it covers what scrolls beneath, a focus ring included, on the dialog's own ground, and what the keyboard reaches is scrolled clear of them. In a low window, a phone on its side or a page enlarged four times, they do not stick and scroll with the rest, since a title of two lines and the actions would leave no room between them; nor do they in a window as narrow as a phone's with its text twice as large, where the dialog also takes the window's whole width. On any phone the header scrolls with the rest and the actions stay. The stylesheet says how low and how narrow. The room the keyboard gets is that of a title of two lines and of two rows of actions, and what is longer covers a field: so a title is a few words, and an action one or two. A word in the title too long for its line breaks, and where the close button would leave the title less than a word, the button goes under it, at the end; a header that holds more than the two is yours to lay out. A form round the footer, or round the body and the footer, takes no box of its own, and hands the dialog's ground on to the footer. The header's title and close button are `space.3` (13 px) apart, the footer's buttons `space.2` (8 px), one step tighter, so that they read as one set of choices.

**What stands in it directly does not make it scroll sideways.** Its column is no wider than the dialog, and what is too long for it breaks: a word in the title, in a paragraph, in the footer, and in a label, a plain fieldset's legend and labels, or a summary that stands in the dialog or in its form; and a button in the footer, in the dialog or in its form takes a second line, its lines as tall as running text, `ins.dialog.button.lineHeight`, `font.lineHeight.normal` (1.5). In a row, a table, a card or a toolbar a button keeps its one line, as [everywhere](./button.md#default), and a label its longest word, as does a choice with a description beside its name: there yours is the rule that lets them break. An `<input type="submit">` cannot wrap, so a long action is a `<button>`. What has a width of its own, a picture, or a calendar on the narrowest phones with large text, goes past the edge alone, and does not take the title and the fields with it. A wide table stands in [`<insufferable-table>`](./table.md), which scrolls by itself.

## States

- **Modal,** opened by `show-modal`: the platform lays the shade, `color.shade`, over the page (`::backdrop`), and the page behind is out of reach.
- **Not modal,** opened by `show()`: no shade, what it does not cover stays usable, and it floats on `shadow.raised` (`ins.dialog.floating`, the `:not(:modal)` state).
- **Closed,** by a `close` or `request-close` command, by a button of its `form method="dialog"`, or, when modal, by Escape.

## Keyboard

The platform's. Escape closes a modal dialog, sending `cancel` and then `close`. While a modal dialog is open the page behind it is inert, so Tab does not reach it, though it may leave the dialog for the browser's own controls.

## Focus

The platform's. Opened, it moves the focus into the dialog, to the one marked `autofocus`, or else to the first that can take it, which is often Close; closed, it hands the focus back to what had it at the opening, if that can still take it. A button since removed, hidden or disabled cannot, and the app then names the next place. In WebKit a button does not take the focus when it is clicked, unless it has `tabindex="0"`; an item of the [menu](./menu.md) needs nothing. The controls inside draw their own rings.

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

The same. The commands are attributes the platform reads, and a form with `method="dialog"` closes the dialog by itself; no script of the kit is involved. A dialog that is not modal is the exception: no command calls `show()`. One written `open` in the markup is shown at once, and is not modal.

## Not built

Dialogs stacked one over another, a wizard with steps, a dialog that is dragged or resized.
