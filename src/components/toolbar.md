# Toolbar

`<insufferable-toolbar>` holding `<button>`s: a row of tools for one thing, such as a text being written, with one tab stop, so that Tab reaches the row once and the arrows move along it. A toolbar, as the [WAI-ARIA Authoring Practices](https://www.w3.org/WAI/ARIA/apg/patterns/toolbar/) describe it. A button with `aria-pressed` is a toggle button; a button with `aria-expanded` and `aria-controls` is a disclosure button, after the [disclosure pattern](https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/), which shows and hides the element it names; any other is left as it is.

**When not.** For one or two buttons, such as Save and Cancel, write plain [buttons](./button.md). To choose how one list is drawn, use a [segmented control](./segmented.md); to swap one passage for another, [tabs](./tabs.md). For places to go, write [links](./link.md).

In plain HTML, with what was tried: [menu or links](https://codeberg.org/egildo/insufferable/src/branch/main/docs/recipes/menu-or-links.md) and [focus and keys](https://codeberg.org/egildo/insufferable/src/branch/main/docs/recipes/focus-and-keys.md).

```html
<insufferable-toolbar aria-label="Format">
  <button type="button" class="plain" aria-pressed="false">Bold</button>
  <button type="button" class="plain" aria-pressed="true">Italic</button>
  <button type="button" class="plain">Clear</button>
</insufferable-toolbar>
```

Its page is [`dev/toolbar.html`](../../dev/toolbar.html), which links back here.

## Writes

- **On itself:** `role="toolbar"`, and an `id`, `ins-toolbar-` and a number, when it has none.
- **On each toggle button and each disclosure button,** a button that is its direct child: `commandfor`, naming the toolbar, unless the button names its own target; and `command`, `--press` for a toggle button and `--expand` for a disclosure button, unless the button names its own command; and `type="button"`, unless it has a `type`, since inside a form a button with a command and no type does nothing. An attribute the app wrote stands, so a button pointed elsewhere sends its command there, and the toolbar's default does not run for it. A `commandfor` a toolbar wrote is its own: a button moved into another toolbar is pointed at that one.
- **On every button:** the roving `tabindex`, `0` on the button that holds the tab stop and `-1` on the others. The stop is the button last focused, the one in focus when the script arrives included, and stays there if that one becomes `aria-disabled`. When it is gone, `disabled` or `hidden`, the stop goes to the first button that is neither.
- **On the element a disclosure button names:** `hidden` while the button's `aria-expanded` is not `"true"`, taken away while it is. A popover is shown and hidden instead, by `showPopover()`, with the button as its source, and `hidePopover()`; its `hidden` is taken away.
- **On the button, in its default:** `aria-pressed` or `aria-expanded`, turned over. When the platform closes a popover a disclosure button names, by Escape or a click outside, it writes `aria-expanded="false"` on every button of the toolbar that names it, and `"true"` when the popover opens.

It writes these at once, and again whenever the app adds or removes a button, or writes one of the attributes it watches. When focus moves to another of its buttons, only the `tabindex` changes.

## Reads

- **No class of its own.** Its buttons are buttons, drawn by the button's rules, and take their variant from their own class: the page writes `class="plain"`. The shell's stylesheet reads `class="dock"` on it, a narrow column of disclosure buttons, each its icon over its word: see [Shell](./shell.md).
- **On each button:** `aria-pressed`, which makes it a toggle button and says whether it is pressed; `aria-expanded` with `aria-controls`, which make it a disclosure button and say whether what it names is shown; `disabled` or `hidden`, which take it out of the walk; `aria-disabled="true"`, which leaves it in the walk and refuses the command's default; and whether it has a `command`.
- **On itself:** `aria-orientation`; `"vertical"` turns the walk to Up and Down. It changes the keys only: the stylesheet still lays the buttons in a row.
- **On the element a disclosure button names:** whether it has `popover`, whether it is open (`:popover-open`), and the platform's `toggle` on it.
- **Its direction,** `:dir(rtl)`, for the arrows.
- It watches `aria-pressed`, `aria-expanded`, `aria-controls`, `disabled`, `hidden` and `aria-disabled` on its buttons, `aria-orientation` on itself, and the buttons coming and going. When a disclosure button names another element, the toolbar shows or hides that one, and leaves the one it named before as it stands.
- **The tokens:** the group `ins.toolbar`, in `tokens/toolbar.tokens.json`: its gap, and nothing else.

## Sends

`--press` from a toggle button and `--expand` from a disclosure button, to the toolbar, on a click, Enter or Space. The command is the platform's, sent by the button's `commandfor` and `command`, so an app hears it with one `command` listener at its root and cancels it to own the state. A button that names another command sends that one, and a button that names another target sends its command there; the toolbar runs no default for either, though a disclosure button's `aria-expanded` still shows and hides what it names.

A button with `aria-disabled="true"` refuses, and the app can still answer the press:

- **One with a command that starts with `--`** still sends it, to the toolbar or to another target. The default refuses `--press` and `--expand`; an app that owns the state, or that gave the button a command of its own, reads `event.source` and refuses it itself. The click is not cancelled, so a listener for clicks asks for the attribute.
- **Any other** has its click cancelled, so one pointed at a dialog, a menu or a popover opens nothing, and a form is not sent. A listener for clicks asks `event.defaultPrevented`. One on the document in the capture phase runs before the toolbar, and asks for the attribute.

## Default

Unless the app cancels the command, the toolbar turns the sending button's `aria-pressed` or `aria-expanded` over, provided the button is one of its own, can be chosen, and has that attribute; then it shows or hides what a disclosure button names. Moving along the toolbar presses nothing.

Drawn, it is a row: its buttons side by side, centred on one line, `space.1` (5 px) apart, wrapping onto the next line when the row is full.

## States

None of its own. A toggle button pressed (`aria-pressed="true"`) takes the accent, as any pressed button does, and a disabled one loses its contrast: see [Button](./button.md#states). An expanded disclosure button looks as it does at rest, since the button draws no expanded state; the dock draws one.

## Keyboard

After the WAI-ARIA toolbar pattern:

- **Tab** reaches the toolbar at one button, the one last focused, or the first that can be reached; Tab again leaves it.
- **Right and Left** move to the next and the previous button, and wrap; right to left, Left is the next and Right the previous.
- **With `aria-orientation="vertical"`,** Down and Up move instead, and the direction does not turn them.
- **Home and End** go to the first and the last button that can be reached.
- A button with `disabled` or `hidden` is passed over. One with `aria-disabled="true"` is reached, so that it can be found and can say why: the app answers a press on it (a [hint](./tooltip.md), by `interestfor`, shows on it too, but a touch screen may never show one). Moving only moves focus: it presses nothing.
- A key with Alt, Control or Command is the browser's, and one that somebody has already cancelled is theirs: both are left alone.
- **Enter and Space** are the button's own: they press the focused button, which sends its command.

## Focus

One tab stop, held by the button last focused. A button that uses itself up, an Undo with nothing left, takes `aria-disabled="true"` and keeps the focus; `disabled` or `hidden` would drop the focus to the page. The attribute stops no click by itself. The toolbar cancels the click of a button that sends no command of the kit's or the app's, so what such a button does asks `event.defaultPrevented` first. The ring is the button's own: see [Button](./button.md#focus).

## Right to left

The buttons run from the right, since the toolbar is a flex row, and the arrows follow the reading direction: Left moves to the next button. The toolbar reads the direction where it stands. A vertical toolbar's Up and Down do not turn.

## Contrast

None of its own: the toolbar draws nothing but the gap between its buttons. Its buttons owe the button's pairs: see [Button](./button.md#contrast).

## Without script

The buttons are ordinary buttons, each in the tab order, and nothing toggles: the arrows do nothing, `aria-pressed` and `aria-expanded` stay as written, and what a disclosure button names stays as the page wrote it.

## Not built

A vertical layout of its own, outside the dock; an overflow menu for the buttons that do not fit; a toolbar holding other controls than buttons, such as a field or a select, in its walk.
