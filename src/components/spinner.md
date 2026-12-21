# Spinner

```html
<progress class="spinner" aria-label="Loading"></progress>
```

- **The spinner** is the same element without a value, drawn as a ring (`ins.spinner`) with one arc in the accent, `size.box` (16 px) across, and turning once in `motion.spin` (987 ms). A progress without a value is what the platform means by "busy", so it is announced as such; it takes its name from `aria-label` or from the words beside it.

What it shares with the progress bar, how it is drawn without script and how it stands still where motion is reduced, is in [the progress bar's document](./progress.md).

A button that waits does not hold a spinner of its own: `aria-busy="true"` on the button draws the ring, as [the button's document](./button.md) says.

Not built: sizes.
