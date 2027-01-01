# Menu

`<insufferable-menu popover>` holding `<button>`s: a list of actions under the button that opens it, whose `commandfor` names it and whose `command` is the platform's `toggle-popover`. A menu button, as the [WAI-ARIA Authoring Practices](https://www.w3.org/WAI/ARIA/apg/patterns/menu-button/) describe it.

**When not.** For places to go, such as a site's navigation: that is a list of [links](./link.md), in sight, or folded into a [popover](./popover.md) or a [disclosure](./disclosure.md). The arrows here walk only buttons. One answer that a form sends is a `<select>` or radio buttons. Two commands fit in a row as two buttons.

In plain HTML, with what was tried: [menu or links](https://codeberg.org/egildo/insufferable/src/branch/main/docs/recipes/menu-or-links.md). To take this element without the rest: [one element alone](https://codeberg.org/egildo/insufferable/src/branch/main/docs/recipes/one-element-alone.md).

```html
<button type="button" commandfor="edit" command="toggle-popover">Edit <insufferable-icon name="chevron-down"></insufferable-icon></button>
<insufferable-menu id="edit" popover>
  <button type="button" commandfor="editor" command="--cut">Cut</button>
  <button type="button" commandfor="editor" command="--copy">Copy</button>
  <hr>
  <button type="button" commandfor="editor" command="--paste" aria-disabled="true">Paste <small>(nothing copied)</small></button>
</insufferable-menu>
```

- **The items are its direct children,** and buttons only. One inside a `div` is not seen, and a press on anything else, a text field too, is cancelled.
- **One menu for each row,** beside its button, with an `id` made from the record's key. An item then knows its record by the row it stands in.
- **`type="button"` on every item,** unless it is meant to send a form. The menu does not write it, since an item may send one, by `form` or by standing in it. Inside a form, an item with a command and no type does nothing.

Its page is [`dev/menu.html`](../../dev/menu.html), which links back here.

## Writes

- **On itself:** `role="menu"`; an `id`, `ins-menu-` and a number, when it has none; and `aria-labelledby`, naming its opening button, so the menu takes the button's name. Where several buttons open one menu, it is named by the one that did. Opened from something that does not name it in `commandfor`, a row at the pointer, it keeps the name the app gave, if no button outside it names it.
- **On its opening button,** the one that opened it, or, before that, the first in its tree whose `commandfor` names the menu: an `id`, the menu's id, `-opener-` and a number, when it has none.
- **On every button that opens it,** by `commandfor` and the command `toggle-popover` or `show-popover`: `aria-haspopup="menu"`, which tells a screen reader, before the press, that a menu will open. One that the author has written stays as it is. Three buttons are the author's to write it on: one that opens the menu by another command; one that is added to the page later than its menu, which is told when it first opens it; and an item of another menu, where the attribute also draws the mark of a submenu. It is not taken back: take it off a button that you then give other work.
- **On each item,** a button that is its direct child: `role="menuitem"` and `tabindex="-1"`, which takes the items out of the page's tab order.
- **Its open state,** through the platform: `showPopover()`, with the opening button as its source, when Down or Up opens it; `hidePopover()` when Tab leaves it, when an item is chosen, and when focus lands outside it.
- **Focus,** on what opened it, just before it opens, when the focus is nowhere or around it, since WebKit does not focus a pressed button and would have nowhere to go back to (focus in a field, or anywhere else, stays the place to go back to); then on its first item that can be reached, or its last when Up opened it.

It writes all but the last two at once, again whenever the app adds or removes an item, and again each time the menu opens, so an opening button added or renamed later names the menu before it shows. An item that names the menu in its own `commandfor`, for an app that hears its commands there, is not taken for an opening button. It watches its child list and nothing else: not an item's attributes, since it reads `hidden`, `disabled` and `aria-disabled` afresh at each key and each opening, so an item hidden, disabled or enabled later is passed over or reached at once; and not the page, since the opening button is looked for at each opening.

## Reads

- **No class.** It has one look; an `hr` inside is the platform's separator, and an icon may sit before an item's words.
- **A shortcut,** a `kbd` last in an item, and **the mark of a submenu,** the last icon of an item with `aria-haspopup`, which go to the end of the item. The element reads and writes nothing for them; the stylesheet places them.
- **On each item:** `hidden` or `disabled`, which take it out of the walk, out of the landing on opening, and out of the closing on a click; `aria-disabled="true"`, which leaves it in the walk and refuses the press. They are read when a key is pressed or the menu opens, not watched.
- **Its opening button,** by its `commandfor`, the keys pressed on it, and its `aria-disabled="true"`, which refuses the opening.
- **Whether it is open,** the platform's `:popover-open`, and the platform's `toggle` on itself.
- **What opened it,** the `source` of the platform's `beforetoggle`. An app that opens the menu itself hands it on: `showPopover({ source })`.
- **Where focus goes** when it leaves the menu, from `focusout`.
- **The platform's own states:** `:popover-open`, and on an item `:hover`, `:active`, `:focus-visible` and `:disabled`.
- **The tokens:** the group `ins.menu`, in `tokens/menu.tokens.json`, and nothing outside it; each of its tokens is an alias of a role or a scale.

## Sends

No command of its own. The opening button sends the platform's `toggle-popover`; each item sends what its author gives it, by its own `commandfor` and `command`. The platform sends `beforetoggle` and `toggle` on the menu as it opens and closes: an app that wants to know listens for `toggle`, and one that wants to refuse an opening cancels `beforetoggle`.

## Default

Open is the platform's. The popover opens and closes on the platform's commands, closes on Escape or a click outside, and hands focus back to its button; the platform exposes the button as expanded. Inside another popover the platform hands the focus back to nothing, so there the element does it, unless the app moved the focus as the menu closed. Once an enabled item is chosen, the element closes the menu, and then the item acts. By then the focus is back on the button, so a dialog the item opens returns there when it closes. An app's own listener for the item's click finds the menu closed. An app that empties the menu as it closes, or draws it again, does it in `toggle`: in `beforetoggle` the item would be gone before it acts.

A press on an item with `disabled`, on a separator or between the items does nothing, and leaves the focus where it was.

An item with `aria-disabled="true"` leaves the menu open, and keeps the focus. The app can still answer the press, and say why:

- **An item with a command of the app's,** one that starts with `--`, still sends it. The app reads `event.source` and refuses it. The click is not cancelled, so a listener for clicks asks for the attribute.
- **Any other item** has its click cancelled, so a dialog does not open and a form is not sent. A listener for clicks asks `event.defaultPrevented`. One on the document in the capture phase runs before the menu, and asks for the attribute.

**Which one to write.** If the person would look for the command, `aria-disabled="true"`, with the reason in a `<small>` after its words. If not, leave the item out.

Drawn, the menu is a column of items on the raised surface, `color.raised`, in `color.text.1`, with an edge of `color.line` at `border.1` (1 px), corners of `radius.1` (8 px), a padding of `space.1` (5 px), and the raised shadow, `shadow.raised`, which is clear in dark. It is placed by anchor positioning, `space.1` (5 px) under its button, at its start, and flips above when there is no room below; a popover takes the button that opened it as its anchor. It is as wide as its longest item, never wider than the window less `space.1` (5 px) at each edge, nor taller than the room above its button or below it, whichever is more; it scrolls when it holds more. In a window as low as a page enlarged four times, where that room is too little, it lies over its button in the middle of the window. Without anchor positioning it opens in the window's top corner.

An item is a plain button across the menu, in the label style, `typography.label`, its words at the start, on one line until the window is narrower than the item, where they wrap: padded `space.2` (8 px) above and below and `space.3` (13 px) along the line, as a combobox's option is, so that a menu and a list of options, both lists of choices in a layer, set their words at one inset; with corners of `radius.1` (8 px), and an icon `space.2` (8 px) before the words. An icon at the start, a shortcut or a submenu's mark at the end are on the same two insets in every item, since every item runs the width of the menu. In a menu where some items have an icon and others have none, the others are padded by the icon's width, `size.icon` (21 px), and the gap, so their words are on the same line; a menu in which no item has an icon has no such room. A shortcut's cap is pulled in by `space.1` (5 px) above and below, so a key does not make its item taller than the others. The mark of a submenu is mirrored right to left. The menu flips above when there is no room below, to the other side of its button when there is none toward the end of the line, and across the button when neither side is wide enough. A separator, `hr`, is the divider's line with `space.1` (5 px) above and below, across the menu: the browser's auto margins along the line, which in the menu's grid would shrink it to nothing, are cleared.

## States

- **Open** is `:popover-open`, the platform's, reached only by the opening button's command or the keys on it.
- **An item under the pointer** (`:hover`) takes the sunk ground, `color.sunk`; **held down** (`:active`), the deep fill, `color.fillDeep`. Not the fill a control takes on the page, `color.fill`: in dark it is the raised surface itself, so the item would not change.
- **A disabled item,** by `disabled` or `aria-disabled="true"`, is in the disabled text, `color.text.disabled`, with no ground under the pointer, so that it does not offer itself. The reason in its `<small>` is in the second grey, `color.text.2`.

## Keyboard

After the WAI-ARIA menu button pattern:

- **On the opening button,** while the menu is closed: Down opens it on its first item, Up on its last. Enter, Space and a click are the button's own and open it on its first. A button with `aria-disabled="true"` opens nothing, by any of them.
- **In the menu:** Down and Up move to the next and the previous item, and wrap; Home and End go to the first and the last; an item with `disabled` or `hidden` is passed over, and one with `aria-disabled="true"` is reached.
- **Enter and Space** are the item's own: they choose it, which sends its command, and the menu closes.
- **Tab** closes the menu, which hands focus back to its button, and moves on from there.
- **Escape** is the platform's: it closes the menu and hands focus back.
- **A key with Alt, Control or Command,** other than Tab, is the browser's, and one that somebody has already cancelled is theirs: both are left alone. So Down on a button alone in its cell of a grid moves to the next row, and Enter opens its menu; in a cell with a second control the button keeps its keys, and Down opens the menu.

Finding an item by its first letter is not built.

## Focus

The items are out of the page's tab order; focus enters the menu as it opens, on its first or its last item that can be reached. From the keyboard (`:focus-visible`) an item draws the ring inside itself, since a ring outside would be cut off by the menu's edge or cover the next item: an outline of `ring.width` (2 px) in `ring.color`, the accent, at `ring.inset` (-2 px). The outline is always there and clear at rest. Focus that lands outside the menu, and not on its button, closes it.

## Right to left

Up and Down are the same in either direction, and an item's words start at its right. Anchor positioning reads the menu's start from the page's root, not from the box the button stands in: on a right-to-left page the menu opens under its button's right edge, but in a right-to-left box on a left-to-right page it opens under its button's left edge.

## Contrast

The pairs it forms, in light and in dark, as measured on the hex values of the built stylesheet with `contrast` from `src/color.ts`. Those marked as gated are in the contrast gate, `src/color.ts`, which refuses a theme that breaks them.

| Pair | Owes | Light | Dark | |
|---|---|---|---|---|
| `text.1` on `raised`, an item at rest | 4.5 | 17.22 | 11.81 | gated |
| `text.1` on `sunk`, under the pointer | 4.5 | 14.88 | 16.54 | gated |
| `text.1` on `fillDeep`, held down | 4.5 | 13.17 | 8.85 | gated |
| `text.2` on `raised`, the reason beside an unavailable item | 4.5 | 5.05 | 5.34 | gated |
| `accent` on `raised`, the focus ring | 3 | 7.83 | 6.64 | gated, at 4.5 |
| `accent` on `sunk`, the focus ring under the pointer | 3 | 6.77 | 9.30 | gated |
| `accent` on `fillDeep`, the focus ring held down | 3 | 5.99 | 4.98 | gated |

Under the pointer the sunk ground is 1.16:1 against the menu in light and 1.40:1 in dark; held down, the deep fill is 1.31:1 and 1.33:1 against the menu, and 1.13:1 and 1.87:1 against the sunk ground, darker in light and lighter in dark. Grounds that faint are why a focused item draws the ring and not a ground. The menu's edge, `line` on `surface`, is 1.28:1 in light and 1.68:1 in dark and owes nothing: the raised surface and the shadow set it apart. The separator, `line` on `raised`, is 1.31:1 in light and 1.33:1 in dark and owes nothing either, since the items say what they are without it; neither pair is gated. It is the divider's hairline, faint by design, and parts the groups by its room as much as by its line. The disabled text owes nothing: WCAG exempts an inactive control.

## Without script

The popover still opens and closes on its button's command, and closes on Escape or a click outside; Tab walks its buttons, which are in the tab order. It has no role, no label, no arrows, and it stays open after an item is chosen.

## Not built

Checkbox and radio items (`aria-checked`, `--check`), submenus, finding an item by its first letter, a menu opened at the pointer.

Two things are the app's, once an item has closed the menu:

- **Where a popover or a second menu that the item opens will stand.** The item it would stand by is gone, so it stands away from the button, wherever the browser puts a popover that has nothing to stand by. Have the item send a command of the app's, which calls `showPopover({ source })` with the opening button.
- **Where the focus goes after a dialog, when the menu is in a popover and the dialog is outside it.** The dialog closes that popover, and the opening button with it.
