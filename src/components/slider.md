# Slider

The native `<input type="range">`: a track (`ins.slider.track`) and a round thumb (`ins.slider.thumb`) in the accent. Horizontal only.

```html
<p><label for="volume">Volume</label> <input type="range" id="volume" min="0" max="100" value="40"> <output for="volume">40</output></p>
```

- **The platform does the rest:** the value, the arrows, Home and End, Page Up and Down, `step`, `input` and `change`, the form's value.
- **The figure is the page's.** An `output` after the slider, outside its label, which may hold one control only. The slider takes the whole line, so the figure stands under it; in a flex row it stands beside. The page's script writes it, at the start too. If the exact figure matters, use a text field.
- **No `list`.** The marks of a `datalist` are not drawn here, and in Chromium and Firefox they still pull the pointer.
- **The thumb takes the input's colour** (`currentColor`), so the hover (`accentStrong`) and the disabled (`lineStrong`) are the input's own states. The thumb against the page is 7.70:1 in light and 8.37:1 in dark.
- **The focus ring is round the input,** not the thumb, since a thumb is not an element a stylesheet can ring in every engine.
- **Forced colours** draw no ground, so the slider is drawn there by outlines that are clear otherwise: the track an empty tube, the thumb a full disc. The thumb of a disabled slider is an empty ring in Chromium and a disc in the system's grey in Firefox. A theme leaves `outlineColor` clear: the enabled thumb works out its outline's width and offset from its own size, so a colour there covers it whole.
- **The track is not filled.** The engines do not all draw a filled part, and a bar filled in one and not in another would say two things.

- **Measuring is not adjusting.** Only the slider has a thumb. The meter and the progress bar are a track and a bar, with no handle, no pointer cursor and no focus ring, so nothing on them looks draggable; their pages show them at 0, 50 and 100 and on a raised surface. The track is the line colour, 1.3:1 against the raised surface in light and 1.3:1 in dark: quiet on purpose, since the value's colour and length carry the measure and the number is written beside it. The tracks do not read `sunk`, which is lighter than the line in light (1.16:1 on the raised surface).

Not built: a vertical slider, a filled track, and two thumbs for a range.
