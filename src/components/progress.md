# Progress

The native `<progress>`, `<progress class="spinner">` and `<meter>`, which show how far a piece of work has got, that something is being waited for, and how much of a range is used. The stylesheet draws each, and none needs script.

**When not.** For how full something is, such as a disk, write a [meter](./meter.md): a progress bar is for work that ends. For a value that the person sets, use a [slider](./slider.md).

```html
<label>Upload, 40% <progress value="40" max="100"></progress></label>
```

- **Progress** is a track (`ins.progress`) and its done part (`ins.progress.value`) in the accent, as wide as its container. Without a `value` it is busy (`:indeterminate`) and a light travels along the track once in `motion.sweep` (1597 ms).
- **Not known is not zero.** Without a `value` nobody knows how much is done; `value="0"` says that nothing is done yet.
- **It needs a name:** a `label` round it, as above, or `aria-labelledby` pointing at the words. Words that only stand beside it do not name it.
- **It is a drawing, not news.** The platform does not promise that a change of value is spoken. A step or an end that the person waits for is also a sentence, in a `role="status"` that was on the page before.
- **It has no way to say that work stopped.** There is no failed bar and no finished one, only a full one. When the work ends, well or badly, the app takes the bar away and a sentence says what happened.
- **Reduced motion.** Where the person asks for less, the light and the ring stand still (`prefers-reduced-motion`). The ring still shows its arc, and the words beside it say what is happening.
- **Contrast.** The value against the track is 3.5:1 or more in light and in dark (progress 6.0 and 5.0, the three meter parts from 3.6 up). The track against the page is about 1.3 to 1.7: it frames the value and carries nothing the value does not.
- **Forced colours.** The bar draws an edge, its value and its travelling light in the colour of the text round it. The ring keeps three of its sides, so that it can still be seen to turn.
- **Measuring is not adjusting.** Only the slider has a thumb. The meter and the progress bar are a track and a bar, with no handle, no pointer cursor and no focus ring, so nothing on them looks draggable; their pages show them at 0, 50 and 100 and on a raised surface. The track is the line colour, 1.3:1 against the raised surface in light and 1.3:1 in dark: quiet on purpose, since the value's colour and length carry the measure and the number is written beside it. The tracks do not read `sunk`, which is lighter than the line in light (1.16:1 on the raised surface).

Not built: a vertical bar; the value written inside the bar.
