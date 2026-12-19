# Slider

The native `<input type="range">`: a track (`ins.slider.track`) and a round thumb (`ins.slider.thumb`) in the accent. Horizontal only.

```html
<label>Volume <input type="range" min="0" max="100" value="40"></label>
```

- **The platform does the rest:** the value, the arrows, Home and End, Page Up and Down, `step`, `input` and `change`, the form's value.
- **The thumb takes the input's colour** (`currentColor`), so the hover (`accentStrong`) and the disabled (`lineStrong`) are the input's own states. The thumb against the page is 5.1:1 in light and 5.8:1 in dark.
- **The focus ring is round the input,** not the thumb, since a thumb is not an element a stylesheet can ring in every engine.
- **The track is not filled.** The engines do not all draw a filled part, and a bar filled in one and not in another would say two things.

Not built: a vertical slider, a filled track, and two thumbs for a range.
