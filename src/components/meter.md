# Meter

The native `<meter>`: a bar that shows how much there is within a known range, such as disk used or marks out of ten.

**When not.** For how far a piece of work has got, use [progress](./progress.md). For a value that the person sets, use a [slider](./slider.md). For a number with no upper limit, such as unread messages, write the number, or a [count](./count.md).

```html
<label>Disk used, 72 of 100 GB <meter min="0" max="100" low="60" high="85" optimum="0" value="72"></meter></label>
```

- **The platform's own `low`, `high` and `optimum`** sort the value into the best part (`ins.meter.optimum`, `ok`), the middle (`ins.meter.suboptimum`, `warn`) and the worst (`ins.meter.worst`, `danger`). The length says how much and the colour only which part, so the number is written beside it. Each engine names the parts its own way, so each has its own rule; Chrome cannot resolve a percentage height for them, so they take the track's height from its token.
- **The words carry the figure and its unit.** The element has no unit, and draws 12 of 10 as 10 of 10.
- **Without `low`, `high` and `optimum`** every value is in the best part, a full disk too. Write all three or none: without `optimum` the platform guesses which end is good. A value exactly on the boundary of the best part is drawn as the best by Chromium and WebKit, as the middle by Firefox.
- **Forced colours** keep the edge and the length, in the colour of the text round it. The three parts look alike there.

What it shares with the progress bar, why neither has a handle, how it is drawn without script and the contrast of its parts, is in [the progress bar's document](./progress.md).

Not built: a vertical meter.
