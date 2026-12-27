# Toolbar, menu and popover, tried

## The answer

The failing cases for the three elements reproduce, and the patches repair them, in three engines. The popover's sheet should not be built as written: `overflow-wrap: anywhere` breaks words in the middle inside a table, even in a large window. The menu has two smaller holes: a refused opening can still move the focus, and a press on anything but a button is now cancelled.

Probes: [cases and attempts to break](../../probes/tried-overlays-1.mjs), [refusal and popover content](../../probes/tried-overlays-2.mjs), [ways to wrap](../../probes/tried-overlays-3.mjs), [helper](../../probes/tried-overlays-1-lib.mjs). Each serves its own patched copy of `cda1976` as "after". Engines: Playwright's Chromium 153.0.8010.12, Firefox 155.0, WebKit 26.6.

## What I saw

- **observed** Toolbar's six rows, and the menu's dialog, button, naming, press and vertical-toolbar rows, hold before and after, as do the controls tried.
- **observed** At 320 by 256, menu and popover go from none to twelve of twelve places whole and pressable. At 390 by 700 neither covers its button. The popover goes from 87 px wide to 310.
- **observed** At 1280 by 800, plain content: no edge moves; 2 px for the item with a key, in WebKit.
- **observed** Neighbours: in a horizontal toolbar, Down still opens the menu, Escape returns, Right moves on. A shell pane made a popover has the same box before and after.
- **observed** A five-column table in a popover: today no word is split. Patched, 4 are split at 1280 by 800 ("Ingredient", "Wednesday") and 11 at 320 by 600. The panel's box does not change at 1280.
- **observed** Repair: `overflow-wrap: break-word` with `grid-template-columns: minmax(0, 1fr)` splits no table word, and still wraps a word longer than the window. At 320 the table scrolls sideways inside the panel. `break-word` alone does not wrap the long word.
- **observed** The app refuses the menu's opening with a listener added after the element is defined: the menu stays closed, but the focus has left the text field for the button. The plan's control passes because its listener is added before the module runs.
- **observed** Candidate repair: remember the focus, and in a `setTimeout` put it back if the event was cancelled. It works when the app calls `showPopover`, not after a click.
- **observed** A text field inside a menu can no longer be focused by clicking. The document asks for buttons only; it should say so.
- **observed** `showPopover({ source: button })` with the caret in a text field, then Escape: today back in the field, after on the button. An app's keyboard shortcut loses the caret.
- **observed** A menu item that opens a popover by `command`: today the popover does not stay open. After, it does; Firefox and WebKit set it by the menu's button, Chromium in the window's top corner.
- **observed** Toolbar: if what a button shows stands inside the toolbar and the app sets `hidden` on it while `aria-expanded="true"`, the element now takes it off again. This comes from watching `hidden`.
- **observed** A toolbar button with a `command` the app wrote and no `type`, in a form, is still dead. Only toggles and disclosure buttons get the type.

## What surprised me

The wrapping rule that rescues the popover at 320 px harms it in a large window, where nothing was wrong. A measure of edges cannot show it.

## What I had to guess

- `notOurs`: the overlay plan names it; its body is only in [the places' plan](../../elements/places.md#what-the-family-shares).
- The popover's content for "87 by 1,094": the plan does not say. I used three short paragraphs.
- The menu's sheet: the plan sends to the sketch for the rules. I took the patch.

## What I could not settle

- Whether `minmax(0, 1fr)` moves anything else: not run against the edges, the calendar or the twelve places.
- `100dvw` where a scrollbar takes room, as on Windows: the engines here drew none that I saw. A real window at 320 px would settle it.
- Touch scrolling of a long menu with the new `pointerdown` handler, a screen reader, an installed browser: not tried.
