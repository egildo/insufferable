# Checkbox, radio, switch

The native `<input type="checkbox">` and `<input type="radio">`, drawn by the platform in the accent (`accent-color`), and the switch: a checkbox with `role="switch"`.

```html
<label><input type="checkbox" checked> Ripe</label>
<label><input type="radio" name="cook"> Baked</label>
<label><input type="checkbox" role="switch"> Notifications</label>
```

- **Checked is `:checked`,** the selection axis.
- **A label holding one** sits it beside its words, in the body style, and greys with it when it is disabled.
- **The switch** is the input alone: `appearance: none`, its track the background, its thumb a circle in the text colour drawn by a gradient, at the start and, checked, at the end. Right to left it is mirrored. `role="switch"` is both what it means and what draws it. Safari's `switch` attribute is not used: only Safari has it.
