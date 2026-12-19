# Callout

A note set apart from the text around it, styled by its role. There is no native element for it: `<aside>` is a landmark, too heavy for a note in the flow.

```html
<div role="note"><p>A quince is too hard to eat raw.</p></div>
<div role="note" class="danger"><p>Do not eat the seeds.</p></div>
<div role="alert" class="danger"><p>The recipe has no title.</p></div>
```

- **`role="note"`** for a note that is part of the page; **`role="alert"`** for one that appears after an action and must be announced, as the platform announces an alert when it is added.
- **A tinted ground and a bar at the start,** in the accent; `class="danger"` in the danger. The tints are pale in light, `blue.25` and `red.25`, because on the next step a link would fall under 4.5:1; every text and link on them keeps it.
- **`class="warn"`** is the warning's tint, `warnTint` (`amber.25` in light, `amber.900` in dark) with a bar in `ins.color.warn`. Text on it is 14:1 or more in both schemes, the bar 4.9:1 or more.
- **It holds any flow content,** paragraphs, lists, an icon; its first and last child sit flush with its edges.
