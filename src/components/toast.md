# Toast

A message that comes and goes without being asked for: a region, `<div class="toasts" role="status">`, and its items, `<div class="toast">`.

```html
<div class="toasts" role="status"></div>
<!-- the app puts one in: -->
<div class="toast" id="saved">
  <p>Quince paste saved.</p>
  <button class="plain">Undo</button>
  <button class="plain" aria-label="Dismiss" commandfor="saved" command="--dismiss"><insufferable-icon name="x"></insufferable-icon></button>
</div>
```

- **The region sits in the page from the start, empty,** so that what is put into it is announced, politely. A toast that must interrupt is `role="alert"`, `class="warn"` makes it a warning and `class="danger"` an error.
- **No element, and no state.** The app puts each toast in and takes it out, as it does a chip. The time-out is the app's, and it must stop while the pointer or focus is on the toast (WCAG 2.2.1). The close button sends `--dismiss`, which the app hears at the root.
- **Placement:** fixed to the end corner of the window (`ins.toast.region`), `size.measure.2` (322 px) wide, its toasts one above another, and the region lets the pointer through everywhere but on a toast.
- **The surface** is the card's raised colour with the menu's shadow and a bar at the start, in the accent, the warning or the danger (`ins.toast`). The bar is colour alone, so a warning or an error says so in its words as well, as the log's line does with its status: "Changed elsewhere to 131,04 €", not a bare "Conflict". The bar owes 3:1 on the raised colour: the warning's holds 5.18 in light and 5.07 in dark, the danger's 5.71 in both.
- **Not on paper.** A fixed region would print on every sheet, over the text.
- **Not in the top layer.** A menu open over it covers it, and a modal dialog makes everything outside the dialog inert, a toast included: a toast a dialog raises goes in a region inside that dialog.
- **Motion:** a toast comes in with a fade and a short rise, `motion.medium` (233 ms), from `@starting-style`. It leaves at once, since the app removes it. Where motion is reduced, it simply appears.

Not built: a toast in the top layer; a limit on how many show at once; the time-out, which is the app's.
