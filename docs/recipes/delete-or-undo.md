# Delete, with an undo or with a question

*No, not that one. Also searched as: confirm delete dialog, “are you sure”, undo delete, soft delete.*

**If your server can keep what was removed, remove at once and offer it back where it was.** Ask first only when nobody will hold it, or nobody should.

## Which one

| When the person sees the mistake | The page should | How |
| --- | --- | --- |
| Nothing had to go, as with a note half written in a dialog | keep it, and ask nothing | Empty no field. `<button type="button" commandfor="note" command="close">Close</button>` closes the dialog `note` |
| The server still holds it | act, and leave a way back where the thing was | [The HTML](#the-html) |
| Nobody will hold it, or nobody should, as with a secret or a request to be forgotten | ask first | [The question](#the-question) |
| It starts something outside at once, such as a message or an order | ask first, even if it can be undone | [The question](#the-question) |

A way back that leaves with its message after a few seconds is a question asked too late.

## The HTML

This is the whole page that answers the removal of Medlar. It needs no script and no stylesheet.

```html
<!doctype html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Batches</title>
<h1>Batches</h1>
<table>
  <caption>On the shelf</caption>
  <thead><tr><th scope="col">Batch</th><th scope="col">Weight</th><th scope="col">Actions</th></tr></thead>
  <tbody>
    <tr>
      <th scope="row">Quince</th><td>2 kg</td>
      <td><form action="/batches/quince/remove" method="post"><button aria-label="Remove Quince">Remove</button></form></td>
    </tr>
    <tr>
      <td colspan="2"><p tabindex="-1" autofocus>Removed: Medlar, 1 kg. Kept until 31 January.</p></td>
      <td><form action="/batches/medlar/restore" method="post"><button aria-label="Put back Medlar">Put back</button></form></td>
    </tr>
    <tr>
      <th scope="row">Sloe</th><td>500 g</td>
      <td><form action="/batches/sloe/remove" method="post"><button aria-label="Remove Sloe">Remove</button></form></td>
    </tr>
  </tbody>
</table>
```

- **The line stays where the batch was.** It says until when the batch is kept, and holds its own way back, so it is still there tomorrow. Do not count it with the batches.
- **One way back for each removal.** Three removals by mistake need three lines, and only the latest has `autofocus`.
- **The focus lands on the words,** not on a button. Enter held down from Remove does nothing there. [A held key is many presses](./focus-and-keys.md#a-held-key-is-many-presses), and on the next Remove it would empty the list.
- **Tab goes on to Put back.** In Safari we expect that [Option must be held](./focus-and-keys.md#some-keys-are-the-browsers).
- **Do not send the person to a `#` in the address.** With one that names something on the page, the browser [skips `autofocus`](https://html.spec.whatwg.org/multipage/interaction.html#flush-autofocus-candidates).

To take the row away without loading the page, see [focus after removal](./focus-after-removal.md).

### The question

For what no server will keep. This is a piece of a page.

```html
<button type="button" commandfor="ask" command="show-modal">Delete the notebook</button>
<dialog id="ask" role="alertdialog" aria-labelledby="ask-title" aria-describedby="ask-what">
  <h2 id="ask-title">Delete the Quince notebook?</h2>
  <p id="ask-what">All fourteen pages go, for you, Ada and Bruno. No copy is kept.</p>
  <form action="/notebooks/quince/delete" method="post">
    <button formmethod="dialog" autofocus>Cancel</button>
    <button>Delete the notebook</button>
  </form>
</dialog>
```

- **The title names the thing, the text says what goes and for whom, and the button repeats the verb.**
- **Cancel has `autofocus`.** Without it the focus goes to [the first thing in the dialog that can take it](https://html.spec.whatwg.org/multipage/interaction.html#focus-delegate), which may be a link in the text. With it, Enter held down on the button that opens the dialog opens and cancels in turn, and deletes nothing.
- **`formmethod="dialog"`** makes Cancel close the dialog and send nothing. Escape does the same.
- **It needs no script** in a browser that knows [`commandfor`](https://developer.mozilla.org/en-US/docs/Web/API/Invoker_Commands_API). We expect an older one to do nothing when the button is pressed.
- **In WebKit a click does not focus that button,** so closing may leave the focus nowhere: see [the cure](./focus-and-keys.md#safari-does-not-focus-a-clicked-button).

## What the server does

| What arrives | It does | It answers |
| --- | --- | --- |
| Remove | Keeps the batch, and notes the day it will go | [`303`](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Redirections) to `/batches?changed=medlar`, which is the page above |
| The same Remove again | Nothing | The same `303` |
| Put back, in time | Puts it back | `303` to `/batches?changed=medlar`, where the row now begins as below |
| The same Put back again | Nothing | The same `303` |
| Put back, too late | Nothing | [`410`](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/410), the page, with the line below where the row was |
| Delete the notebook, once or twice | Deletes it once | `303` to a page whose heading says it is deleted, with `tabindex="-1"` and `autofocus` |
| A batch or notebook of somebody else | Nothing | `404`, or `403` if they may know that it exists |
| Any of these by `GET` | Nothing | `405`. A link that deletes may be followed by a program that only looks ahead |

The row that was put back, and the line for a way back that has gone:

```html
<tr><th scope="row" tabindex="-1" autofocus>Medlar, back on the shelf</th><td>1 kg</td><td><form action="/batches/medlar/remove" method="post"><button aria-label="Remove Medlar">Remove</button></form></td></tr>
<tr><td colspan="3"><p tabindex="-1" autofocus>Not put back: Medlar, 1 kg. It was deleted on 31 January.</p></td></tr>
```

Give each act its own address. With one that switches between removed and kept, two presses undo each other. Say how long you keep things, and delete them on that day. WCAG asks that removing somebody's data be [reversible, checked or confirmed](https://www.w3.org/TR/WCAG22/#error-prevention-legal-financial-data), and names no period.

## The mistake

```html wrong
<button type="button" commandfor="ask" command="show-modal">Delete the notebook</button>
<dialog id="ask">
  <p>Are you sure?</p>
  <form action="/notebooks/quince/delete" method="post">
    <button autofocus>OK</button>
    <button formmethod="dialog">Cancel</button>
  </form>
</dialog>
```

Enter held a moment too long on the first button deletes the notebook: the dialog opens, and the next repeat presses OK. Nothing says what will be deleted.

## Tested

| | |
| --- | --- |
| Tried, 1 January 2027 | The blocks above as printed, with a server made for the check, and no stylesheet, in Playwright's Chromium 153, Firefox 155 and WebKit 26.6 on macOS. A held key was the tool's repeat of it |
| Not tried | A screen reader, an installed browser, a phone, a real held key. What your server keeps and answers is advice |
| To run it again, or cite it | [The check](../../specs/007-recipes/probes/delete-or-undo.mjs), and [how](./how-it-was-tried.md) |

## With insufferable

The same markup: the [dialog](../../src/components/dialog.md) draws the question, with a bar for `role="alertdialog"`, and the [table](../../src/components/table.md) the rows.
