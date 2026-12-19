# Toolbar

`<insufferable-toolbar>` holding `<button>`s: a row of controls with one tab stop.

```html
<insufferable-toolbar aria-label="Format">
  <button class="plain" aria-pressed="false">Bold</button>
  <button class="plain" aria-pressed="true">Italic</button>
  <button class="plain">Clear</button>
</insufferable-toolbar>
```

- **It writes:** `role="toolbar"`; on each button with `aria-pressed`, `commandfor` naming the toolbar and `command="--press"` unless it names another; on each button with `aria-expanded` and `aria-controls`, a disclosure button after the [APG disclosure pattern](https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/), `commandfor` and `command="--expand"`, and `hidden` on the element it names while it is closed, or, for a popover, shows and hides it, and turns `aria-expanded` back when the platform closes it; the roving `tabindex`, held by the button last focused. It gives itself an id when it has none.
- **It reads:** `aria-pressed`, `aria-expanded`, `disabled` and `aria-disabled` on its buttons, and `aria-orientation` on itself, and watches them.
- **It sends:** `--press` from a toggle button and `--expand` from a disclosure button, on a click, Enter or Space.
- **Its default:** turns the button's `aria-pressed` or `aria-expanded` over, unless the app cancels the command, and shows or hides what a disclosure button names.
- **The keyboard,** after the WAI-ARIA toolbar pattern: the arrows move between the buttons and wrap, following the reading direction, Home and End go to the ends, a disabled button is passed over. With `aria-orientation="vertical"`, the arrows are Up and Down. Moving presses nothing.
- **Its buttons are buttons,** styled as any: the demo writes `class="plain"`. A button that is neither a toggle nor a disclosure is left alone.
- **Without script** the buttons are ordinary buttons in the tab order, and nothing toggles.
