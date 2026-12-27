# What else can I do with this: trying to break it

## The answer

The choice between menu, links and passage survived. What broke is the script's trust that a row looks like Ada's: its first `commandfor` is the menu button, its `id`s are its own, it always has "Mark as paid", and nothing else in it takes the focus. Each change is one an author would make.

## What I saw

Playwright's Chromium 153, Firefox 155 and WebKit 26.6, on the markup copied out of the recipe: [first probe](../../probes/recipe-what-else-break.mjs), [second probe](../../probes/recipe-what-else-break-2.mjs).

| Change | What happens | Word |
| --- | --- | --- |
| A "Note" popover button in a row, before Actions | Right-click and Shift+F10, even on Actions itself, open the note. Without it they open the menu (control) | observed |
| The row is copied with its `id`s, as "Duplicate" might | The copy's button opens the original's menu. "Delete" from the copy asks "Delete Ada's order?" | observed |
| The name becomes a link | P on the link marks Ada as paid. Shift+F10 on the link opens the row menu, though a right-click there keeps the browser's menu | observed |
| A second table of orders | P, right-click and the menu keys do nothing there: the script takes the first `tbody` only | observed (P, pointer); reasoned (keys) |
| A row with no commands | A right-click shows nothing at all: the browser's menu is cancelled, then the script throws | observed |
| A paid row without "Mark as paid" | P throws | observed |
| "Delete" added to the search's list | The search asks "Delete Ada's order?", the first row's, which nobody chose | observed |
| The app's script not yet there, or refused | "Delete" still opens "Delete this order?", and its buttons then do nothing | observed |
| A longer reason beside an unavailable item, window 390 px | The menu is 467 px or more wide and the reason ends outside the window. The kit's items do not wrap. With "(no address)" it fits (control) | observed |
| The popover of links is the last thing on the page | Tab past the last link leaves it open. Nothing takes the focus, so no `focusin` comes | observed; in an installed browser the focus goes to the toolbar (reasoned) |

Four sentences of the recipe are therefore false as written. "P is heard only by a row's button and its menu" (the code listens to the whole `tbody`), which also undoes the claim for level A of character key shortcuts once a row holds a link. "Rows may be added, removed or sorted, and the recipe holds" (not for a copied row, or a row without commands). "The app's commands do nothing until its own script runs" (Delete asks its question). "Each command lives in one place" is true only of commands that belong to no row.

**What did not break.** The menu at the pointer in a right-to-left page, and the browser's menu on a clicked link.

**Links checked.** The [menubar pattern](https://www.w3.org/WAI/ARIA/apg/patterns/menubar/#keyboardinteraction) and the [disclosure navigation example](https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/examples/disclosure-navigation/#aboutthisexample) say what the recipe says they do. So do [character key shortcuts](https://www.w3.org/WAI/WCAG22/Understanding/character-key-shortcuts.html), the [keyboard practice](https://www.w3.org/WAI/ARIA/apg/practices/keyboard-interface/#focusabilityofdisabledcontrols), the [Pointer Events note on order](https://www.w3.org/TR/pointerevents3/#compatibility-mapping-with-mouse-events) and MDN's compatibility data for Safari on the iPhone (read).

## What surprised me

The menu opened by its own button held, except on a copied row. The faster roads break most: they find things by position in the page instead of by name. Small repairs, untried: mark the menu button and look for that; return early when it, or "Mark as paid", is missing; answer P and Shift+F10 only when the event starts on that button or in its menu; say that `id`s come from the record's key, not the person's name.

## What I could not settle

- A refused request: the recipe makes none.
- A menu inside a menu, or a row with a checkbox or field: not tried.
- Whether an installed browser closes the last popover when the focus leaves for the toolbar: needs a person.
