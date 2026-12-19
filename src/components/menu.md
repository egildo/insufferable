# Menu

`<insufferable-menu popover>` holding `<button>`s, opened by a button whose `commandfor` names it and whose `command` is the platform's `toggle-popover`.

```html
<button commandfor="edit" command="toggle-popover">Edit <insufferable-icon name="chevron-down"></insufferable-icon></button>
<insufferable-menu id="edit" popover>
  <button commandfor="editor" command="--cut">Cut</button>
  <button commandfor="editor" command="--copy">Copy</button>
  <hr>
  <button disabled>Paste</button>
</insufferable-menu>
```

- **Open is the platform's.** The popover opens and closes on the platform's commands, closes on Escape or a click outside, and hands focus back to its button; the platform exposes the button as expanded. An app that wants to know listens for `toggle`; one that wants to refuse an opening cancels `beforetoggle`.
- **It sends no command of its own.** Each item sends what its author gives it; once one is chosen, the element closes the menu, after the item's command.
- **It writes** `role="menu"`, a label from its button (`aria-labelledby`), and `role="menuitem"` and `tabindex="-1"` on each item. It gives itself and its button an id when they have none. An `hr` inside is the platform's separator.
- **The keyboard,** after the WAI-ARIA menu button pattern: on the button, Down opens the menu on its first item and Up on its last; a click opens it on its first. In the menu, Up and Down move and wrap and pass over a disabled item, Home and End go to the ends, Tab closes it and moves on, and Escape closes it.
- **Placed by anchor positioning** under its button, at its start, flipping above when there is no room; a popover takes the button that opened it as its anchor. Without anchor positioning it opens where the browser puts a popover.
- **On the raised surface,** with a shadow in light. An item is a plain button across the menu, in the label style: under the pointer the fill, focused the accent ring inside, as a tab's, since the fill alone is 1.16:1 against the menu.
- **Without script** the popover still opens and closes, and Tab walks its buttons.

Not built: checkbox and radio items (`aria-checked`, `--check`), submenus, finding an item by its first letter.
