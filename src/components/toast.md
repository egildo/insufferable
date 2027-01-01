# Toast

A short word that something was done, for a press that is out of view or gone: a region, `<div class="toasts" role="status">`, and what it holds, `<div class="toast">`.

**When not.** Where the button is in view, write a line in a `role="status"` beside it, which covers nothing. For a failure, an Undo, or anything to answer or to know for the next step, use a [callout](./callout.md) beside its subject, which stays.

In plain HTML, with what was tried: [where a message goes](https://codeberg.org/egildo/insufferable/src/branch/main/docs/recipes/where-a-message-goes.md) and [delete, with an undo or with a question](https://codeberg.org/egildo/insufferable/src/branch/main/docs/recipes/delete-or-undo.md).

```html
<div class="toasts" role="status"></div>
<!-- the app puts one in, in place of the last: -->
<div class="toast"><p>Quince paste saved.</p></div>
```

- **It may be missed, so nothing may depend on it.** Its words are for what the page shows or keeps elsewhere.
- **Nothing to press, and no failure.** An Undo would leave with its message, and take the focus with it. News about the whole page, "This page is out of date", goes in a line at its head that does not scroll away.
- **The region sits in the page from the start, empty,** so that what is put into it is announced, politely.
- **One at a time.** The next message replaces the last. Piled up, the first ones leave the window at the top, where no wheel brings them back.
- **No element, and no state.** The app puts the toast in and takes it out. The time-out is the app's; the page uses six seconds.
- **Placement:** fixed to the end corner of the window (`ins.toast.region`), `size.measure.2` (322 px) wide, and the region lets the pointer through everywhere but on a toast.
- **The surface** is the card's raised colour with the menu's shadow and a bar at the start in the accent (`ins.toast`). `class="warn"` and `class="danger"` still colour the bar, for apps that have them; do not write new ones.
- **Not on paper.** A fixed region would print on every sheet, over the text.
- **Not in the top layer.** A menu open over it covers it, and a modal dialog makes everything outside the dialog inert, a toast included: a toast a dialog raises goes in a region inside that dialog.
- **Motion:** a toast comes in with a fade and a short rise, `motion.medium` (233 ms), from `@starting-style`. It leaves at once, since the app removes it. Where motion is reduced, it simply appears.

Not built: a toast in the top layer; the time-out, and the removal of the last message, which are the app's.
