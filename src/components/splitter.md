# Splitter

The line between two panes that changes their sizes: `<insufferable-splitter>` between them, `aria-controls` naming the primary pane, the one it sizes. It follows the [APG window splitter pattern](https://www.w3.org/WAI/ARIA/apg/patterns/windowsplitter/), vertical and variable.

```html
<aside class="pane" id="structure" aria-labelledby="structure-title">…</aside>
<insufferable-splitter aria-controls="structure"></insufferable-splitter>
<main class="pane">…</main>
```

- **It writes:** `role="separator"`, `aria-orientation="vertical"`, `aria-valuemin="0"`, `aria-valuemax="100"`, `aria-valuenow`, `tabindex="0"`, and `aria-labelledby` naming its pane's heading, so it takes the pane's name; `hidden` while its pane is hidden or a popover; the pane's `inline-size`, from its value.
- **Its value,** 0 to 100, is the pane's width between its `min-inline-size` and its `max-inline-size` (`size.sideMin` (233 px) and `size.measure.3` (521 px)): 0 is the pane at its smallest. A splitter given no value starts from the pane's own width.
- **It reads:** `aria-valuenow`, and watches it, so an app that writes it, or `.value`, is followed; its pane's `hidden`.
- **It sends** what a range input sends: `input` while the value moves, `change` once it settles, with the value in `.value`. See the contract's exception.
- **The keyboard, as the APG lists it:** Left and Right move the splitter by 5 on its scale, so which of them grows the pane depends on which side of it the pane is; Home and End go to the pane's smallest and largest; Enter collapses the pane to its smallest and restores it.
- **The pointer** drags it; the pane follows.
- **The look:** the splitter takes over the desk's gap, its negative margins giving the gap back, so panes sit as far apart with a splitter as without. The whole gap, top to bottom, answers the pointer, whatever the pane's width. Its grip is a short line, centred in the gap by auto margins and not by a shift from the inline start edge, which in right to left sat it off the line by its own width: in the strong line's grey, longer and darker under the pointer, longer and in the accent while held or focused.

Not built: a horizontal splitter, a fixed one (the APG's two-position kind), F6 between panes.
