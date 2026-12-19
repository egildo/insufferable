# Meter

```html
<label>Disk used <meter min="0" max="100" low="60" high="85" optimum="0" value="72"></meter></label>
```

- **Meter** is a measure in a known range. The platform's own `low`, `high` and `optimum` sort the value into the best part (`ins.meterOptimum`, `ok`), the middle (`ins.meterSuboptimum`, `warn`) and the worst (`ins.meterWorst`, `danger`). The length says how much and the colour only which part, so the number is written beside it. Each engine names the parts its own way, so each has its own rule; Chrome cannot resolve a percentage height for them, so they take the track's height from its token.

What it shares with the progress bar, how it is drawn without script and the contrast of its parts, is in [the progress bar's document](./progress.md).

Not built: a vertical meter.
