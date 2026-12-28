# Choice rows

A group of radio buttons or of checkboxes drawn as rows: `<fieldset class="choices">` holding `<label>`s, each its `<input>`, a title in a `<span>`, what the choice reaches in a `<small>`, and a count. It is the segmented control's pattern, rows instead of segments.

```html
<fieldset class="choices">
  <legend>Amend</legend>
  <label><input type="radio" name="scope" value="this" checked> <span>This paragraph</span>
    <small><code>#riepilogo-s1-p2</code></small> <data value="1">1</data></label>
</fieldset>
```

- **The platform does the choice.** Radio buttons: one checked, the arrows move it, one tab stop. Checkboxes: several, each a tab stop, turned by Space. The form sends the values.
- **The row is the label,** so a click anywhere on it chooses. Its states are its input's, read with `:has(> input:checked)` and `:has(> input:disabled)`: checked, the accent's tint (the description on it 4.8:1 in light, 6:1 in dark); disabled, grey, its description too; checked and disabled, the line's grey.
- **The layout** is a grid on the label: the mark, the title over the description, the count at the end. The mark and the count are level with the title's first line, and the description is in the title's column, so a title or a description that wraps stays in that column and is indented to the title, never under the mark; a long one does not move the mark to the middle of the row, and a selector with no place to break is broken rather than widening the group.
- **The row's name is all its words,** title, description and count, in that order. So put the words that tell the rows apart in the title.
