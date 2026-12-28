# Spinner

```html
<p><progress class="spinner" aria-hidden="true"></progress> Reading the pantry</p>
```

- **The spinner** is the same element without a value, drawn as a ring (`ins.spinner`) with one arc in the accent, `size.box` (16 px) across, and turning once in `motion.spin` (987 ms).
- **The words do the telling.** A ring that stands still looks the same whether the work goes on or is stuck, so it never stands alone. The words beside it do not name it, and a name of its own would say them twice. So the ring is decoration, `aria-hidden="true"`, and the words say what is waited for. Where they come as news, they are in a `role="status"` that was on the page before.
- **It goes when the waiting ends,** well or badly, and the words change with it.

What it shares with the progress bar, how it is drawn without script and how it stands still where motion is reduced, is in [the progress bar's document](./progress.md).

A button that waits does not hold a spinner of its own: `aria-busy="true"` on the button draws the ring, as [the button's document](./button.md) says.

Not built: sizes.
