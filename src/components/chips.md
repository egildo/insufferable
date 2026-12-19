# Chips

A list of removable values: `<ul class="chips">`, each item its text and a button that removes it.

```html
<ul class="chips" id="declarations" aria-label="Declarations">
  <li><code>hyphens: none</code>
    <button commandfor="declarations" command="--remove" value="hyphens"
            aria-label="Remove hyphens: none"><insufferable-icon name="x"></insufferable-icon></button></li>
</ul>
```

- **It is a list,** so it is announced with its count, and each value with its place.
- **Each button is named by what it removes,** in `aria-label`, since every one draws the same ×.
- **It sends `--remove`** to the list, with the value in the button's `value`. The app, hearing it at the root, removes the value, and moves the focus to the next button or the one before, since the one that had it is gone.
- **No default and no script.** A list that removed its own items would hold state the app owns, and nothing in it needs a keyboard of its own: the buttons are in the tab order.
- **The chip** is a pill on the fill with the line round it, its text in the small style; the button is a circle the size of the icon, grey, the line's grey under the pointer.

Not built: a chip that is itself a choice, a chip list the keyboard moves through with the arrows.
