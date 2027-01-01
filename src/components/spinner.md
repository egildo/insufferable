# Spinner

A ring that turns while something is being waited for: `<progress class="spinner">`, with no value.

**When not.** A button that waits holds no spinner of its own: put `aria-busy="true"` on the [button](./button.md), which draws the ring. Where it is known how much is done, use [progress](./progress.md).

In plain HTML, with what was tried: [a list that is late, empty or failed](https://codeberg.org/egildo/insufferable/src/branch/main/docs/recipes/late-empty-or-failed.md) and [sent twice](https://codeberg.org/egildo/insufferable/src/branch/main/docs/recipes/sent-twice.md).

```html
<p><progress class="spinner" aria-hidden="true"></progress> Reading the pantry</p>
```

- **The ring** (`ins.spinner`) is drawn with one arc in the accent, `size.box` (16 px) across, and turning once in `motion.spin` (987 ms).
- **The words do the telling.** A ring that stands still looks the same whether the work goes on or is stuck, so it never stands alone. The words beside it do not name it, and a name of its own would say them twice. So the ring is decoration, `aria-hidden="true"`, and the words say what is waited for. Where they come as news, they are in a `role="status"` that was on the page before.
- **It goes when the waiting ends,** well or badly, and the words change with it.

What it shares with the progress bar, how it is drawn without script and how it stands still where motion is reduced, is in [the progress bar's document](./progress.md).

Not built: sizes.
