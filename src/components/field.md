# Field

The native `<input>` that takes text, `<textarea>` and `<select>`, each named by a `<label>`.

```html
<label>Email <input type="email" required></label>
<label>Season <select><option>Autumn</option><option>Winter</option></select></label>
```

- **A label holding its field** stacks above it. A label naming its field with `for` stays where it is, in the label style.
- **Invalid** is the platform's `:user-invalid`, which waits until the person has changed the field and left it wrong, or `aria-invalid="true"` set by the app. The edge turns `danger`.
- **Disabled** is `disabled`: a grey fill and grey text.
- **A select** takes the platform's customizable look (`appearance: base-select`) where the browser has it, and stays the browser's own elsewhere.
- **The selector** is every input that takes text, `:where(input:not([type=checkbox], [type=radio], …))`, with no weight of its own.
