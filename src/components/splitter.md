# Splitter

The line between two panes that changes their sizes: `<insufferable-splitter>` between them, `aria-controls` naming the primary pane, the one it sizes. It follows the [W3C's window splitter pattern](https://www.w3.org/WAI/ARIA/apg/patterns/windowsplitter/): an upright line that can stop anywhere between the pane's two widths.

**When not.** For a line that only separates two passages: that is a [divider](./divider.md). For a figure that a person sets and a form sends, use a [slider](./slider.md). Where nobody needs to change the widths, leave it out: the [shell](./shell.md) gives its panes their widths without one.

```html
<insufferable-shell>
  <aside class="pane" id="structure" aria-labelledby="structure-title">…</aside>
  <insufferable-splitter aria-controls="structure"></insufferable-splitter>
  <main class="pane">…</main>
</insufferable-shell>
```

- **It writes:** `role="separator"`, `aria-orientation="vertical"`, `aria-valuemin="0"`, `aria-valuemax="100"`, `aria-valuenow`, `tabindex="0"`, and `aria-labelledby` naming its pane's heading, so it takes the pane's name; `hidden` while its pane is hidden or a popover; the pane's `inline-size`, from its value.
- **Its value,** 0 to 100, is the pane's width between its `min-inline-size` and its `max-inline-size` (`size.sideMin` (233 px), or more for [an inspector](./shell.md), and `size.measure.3` (521 px)): 0 is the pane at its smallest. A splitter given no value starts from the pane's own width.
- **It reads:** `aria-valuenow`, and watches it, so an app that writes it, or `.value`, is followed; its pane's `hidden`.
- **It sends** what a range input sends: `input` while the value moves, `change` once it settles at another value, with the value in `.value`. A press that moves nothing sends nothing, and neither does a script that writes the value. See the contract's exception.
- **The keyboard, as the APG lists it:** Left and Right move the splitter by 5 on its scale, so which of them grows the pane depends on which side of it the pane is; Home and End go to the pane's smallest and largest; Enter collapses the pane to its smallest and restores it. With Alt, Control or Command they are the browser's.
- **The pointer** drags it; the pane follows.
- **Without a drag.** WCAG asks that a pointer can do the same [without dragging](https://www.w3.org/TR/WCAG22/#dragging-movements), and the keys do not count. So the page puts two buttons in the pane, and moves the splitter from them:

  ```html
  <p class="width">
    <button type="button" data-by="-20" aria-label="Narrower: Structure">Narrower</button>
    <button type="button" data-by="20" aria-label="Wider: Structure">Wider</button>
  </p>
  ```

  ```js
  document.addEventListener('click', ({ target }) => {
    const step = target.closest('[data-by]');
    if (!step) return;
    const splitter = document.querySelector(`insufferable-splitter[aria-controls="${step.closest('.pane').id}"]`);
    const before = splitter.value;
    splitter.value += Number(step.dataset.by);
    if (splitter.value !== before) for (const type of ['input', 'change']) splitter.dispatchEvent(new Event(type, { bubbles: true }));
  });
  ```

  They stand at the pane's edge that stays still, and go when the pane lies over the others: `.pane[popover] > .width { display: none; }`.
- **What must be there first.** The stylesheet, or the splitter reads a width of nothing and keeps it. Its pane, which it finds when it connects and watches from then on: a page that draws the pane again draws the splitter with it. The [shell](./shell.md), which gives the side pane its two widths and the row its gap; anywhere else the app writes them, a `min-inline-size` and a `max-inline-size` on the pane and a gap of `--ins-shell-gap`, and until the pane has two widths to move between, the splitter leaves it as it is and answers no key and no drag. The two widths are lengths, not percentages, and its `flex-shrink` stays 0, or the value and the width part.
- **The look:** the splitter takes over the desk's gap, its negative margins giving the gap back, so panes sit as far apart with a splitter as without. The whole gap, top to bottom, answers the pointer, whatever the pane's width. Its grip is a short line, centred in the gap by auto margins and not by a shift from the inline start edge, which in right to left sat it off the line by its own width: in the strong line's grey, longer and darker under the pointer, longer and in the accent while held or focused. In forced colours it is a border, since no ground is painted there.

Not built: a horizontal splitter, a fixed one (the APG's two-position kind), F6 between panes.
