# Listbox

The native `<select>` drawn as a list: `size` above 1, or `multiple`. No custom element and no command.

```html
<label>Fruit
  <select name="fruit" size="5">
    <option selected>Apple</option>
    <option>Pear</option>
    <option disabled>Fig</option>
  </select>
</label>
```

- **The platform does the rest:** the choice, one or several (`multiple`, with Shift and the platform's modifier), the arrows, the form's value, `change`.
- **The select is a field,** drawn by the field's rule; its options are rows, a chosen one (`:checked`) in the accent, a disabled one grey, and one both chosen and disabled on the line's grey.
- **Exactly `size` rows show.** The platform makes the list `size` rows of its own height, so an option has no room above or below, and the list measures its content box where the field measures its border box.
- **Where the platform lets an option take focus,** as Chrome's customizable select does, the arrows move focus and Space or Enter chooses; the focused option is ringed inside, in the accent, or on a chosen one in the text on the accent. Elsewhere the select takes focus whole, ringed as a field.

Not built: options holding more than text, until the customizable select reaches the list in every browser.
