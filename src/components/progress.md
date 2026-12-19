# Progress

The native `<progress>`, `<progress class="spinner">` and `<meter>`, each drawn by the stylesheet, none needing script.

```html
<label>Upload <progress value="40" max="100"></progress></label>
```

- **Progress** is a track (`ins.progress`) and its done part (`ins.progressValue`) in the accent, as wide as its container. Without a `value` it is busy (`:indeterminate`) and a light travels along the track once in `motion.sweep` (1597 ms).
- **Reduced motion.** Where the person asks for less, the light and the ring stand still (`prefers-reduced-motion`). The ring still shows its arc, and the words beside it say what is happening.
- **Contrast.** The value against the track is 3.5:1 or more in light and in dark (progress 4.0 and 3.5, the three meter parts from 3.6 up). The track against the page is about 1.3 to 1.7: it frames the value and carries nothing the value does not.

Not built: a vertical bar; the value written inside the bar.
