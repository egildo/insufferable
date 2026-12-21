# Meter

```html
<label>Disk used <meter min="0" max="100" low="60" high="85" optimum="0" value="72"></meter></label>
```

- **Meter** is a measure in a known range. The platform's own `low`, `high` and `optimum` sort the value into the best part (`ins.meterOptimum`, `ok`), the middle (`ins.meterSuboptimum`, `warn`) and the worst (`ins.meterWorst`, `danger`). The length says how much and the colour only which part, so the number is written beside it. Each engine names the parts its own way, so each has its own rule; Chrome cannot resolve a percentage height for them, so they take the track's height from its token.

What it shares with the progress bar, how it is drawn without script and the contrast of its parts, is in [the progress bar's document](./progress.md).

- **Measuring is not adjusting.** Only the slider has a thumb. The meter and the progress bar are a track and a bar, with no handle, no pointer cursor and no focus ring, so nothing on them looks draggable; their pages show them at 0, 50 and 100 and on a raised surface. The track is the line colour, 1.3:1 against the raised surface in light and 1.3:1 in dark: quiet on purpose, since the value's colour and length carry the measure and the number is written beside it. The tracks do not read `sunk`, which is lighter than the line in light (1.16:1 on the raised surface).

Not built: a vertical meter.
