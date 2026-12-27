# What else can I do with this: the trial

## The answer

One page holds all the kinds, and the fact that parts them is what the button hides. Commands go in a menu, which takes the focus and walks by arrows. Links and words go in a `popover` or a `details`, which leave the focus on the button and are walked by Tab. The promises break at a press on a `disabled` item, after Delete, and when an open popover of links is left behind.

[Specimen](../../recipes/what-else.html), [probe](../../probes/recipe-what-else-trial.mjs), [follow-ups](../../probes/recipe-what-else-after.mjs). Engines: Playwright's Chromium 153, Firefox 155, WebKit 26.6.

## The keyboard

| Key | Menu | Popover of links | Details |
| --- | --- | --- | --- |
| Enter, Space on the button | opens, focus on first item | opens, focus stays | opens, focus stays |
| Down on the button | opens, first item | nothing | nothing |
| Up on the button | opens, last item | nothing | nothing |
| Click | opens, first item | opens | opens |
| Down, Up, Home, End inside | move and wrap; both unavailable items passed over | focus does not move | focus does not move |
| Tab inside | closes, next control | next link, then out; stays open | next link, then out; stays open |
| Shift+Tab | closes, previous control | from the button: stays open | from the button: stays open |
| Escape | closes, focus to opener | closes, focus to opener | nothing |
| Click outside | closes | closes | nothing |

WebKit's Tab skips buttons and links here, a plain link on a blank page too; Option+Tab reaches them. After a pointer opening, WebKit's Escape leaves the focus on the body, as it never focused the button.

## What I saw

- observed: `aria-disabled="true"` takes a click and the focus; Enter does nothing and the menu stays. With the app's refusal removed, it runs: the refusal is the app's alone.
- observed: a click on the `disabled` item puts the focus on the body with the menu open. Arrows are then dead, Tab leaves the menu open, Escape closes it onto the body.
- observed: Delete, then the dialog closed by Escape, Keep it or Delete, ends on the body. With the menu closing first (altered copy) it ends on the menu button, except WebKit by pointer, which ends on the body either way.
- observed: `P` presses Mark as paid from the row's button and from its menu, not from Print, not with Control. reasoned: WCAG 2.1.4 allows a single letter [active only on focus](https://www.w3.org/WAI/WCAG22/Understanding/character-key-shortcuts.html) of a component; whether a table row is one could be argued.
- observed: following the link to the heading scrolls there and leaves the popover open. At 390 px the open popover lies over the next `summary`, also when that has the focus.
- observed: the command search runs once. Without the emptying line it runs twice in Chromium and Firefox, once in WebKit.
- observed: the menu button is a button named "Actions for Ada's order"; Chromium's own tree says not expanded, then expanded, and a menu of that name. Both unavailable items read as disabled. The key is part of the item's name, "Mark as paid P".
- observed: nothing leaves the window at 390 or 1000 px; screenshots show the menu whole, the item's reason in faint disabled grey.
- observed: the split button is two buttons and a menu.

## Without script

- observed: menu, popover, details, both dialogs open and close. Menu items are Tab stops; Down does nothing; a chosen command does nothing and the menu stays. The `aria-disabled` item is a Tab stop. The search field keeps its `datalist`; choosing runs nothing.

## What surprised me

The two unavailable items differ by pointer, not by arrows: the natively disabled one loses the focus.

## What I could not settle

- unknown: what a screen reader says of either unavailable item, or of the kbd in a name.
- unknown: expanded state in Firefox and WebKit; Playwright's snapshot shows none for these buttons in any engine.
- unknown: installed Safari's Tab and click focus.
