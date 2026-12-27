# Menu: an unavailable item that can be reached

[Probe](../../probes/element-menu-unavailable.mjs). Observed: Playwright's Chromium 153, Firefox 155, WebKit 26.6; shipped `menu.js` is the control.

## The answer

Reaching it is a two-line change and it works, and the menu can then stop the item's command in all three engines. It cannot stop an app's own `click` listener on `document` in the capture phase, so "it refuses" means "the kit's commands do not go out". For a person who is looking for the item it is better; a person on the way past it pays one press for each.

## What I saw

**Reaching** (observed; the walk and the landing pass over `hidden` and `disabled` only). Down, Up, Home and End visit all six and wrap.

| Case | Shipped, focus | Reachable, focus |
| --- | --- | --- |
| first unavailable, Enter | item 2 | item 1 |
| last unavailable, Up | item 5 | item 6 |
| all unavailable | stays on the opener; menu open, arrows dead | first, or last by Up; arrows work |

The Authoring Practices are guidance, with no must or should here (read). A menu opens on its [first item](https://www.w3.org/WAI/ARIA/apg/patterns/menubar/), with no exception for a disabled one; Up onto the last is [optional](https://www.w3.org/WAI/ARIA/apg/patterns/menu-button/#keyboardinteraction); a note says disabled items take focus and cannot be activated. Keeping them focusable is what [its examples do](https://www.w3.org/WAI/ARIA/apg/practices/keyboard-interface/#focusabilityofdisabledcontrols).

**Refusing** (observed; Enter, Space and click agree). What an app hears from an unavailable item:

| The menu | capture on `document` | on the item | bubble on `document` | `command` | a `show-modal` item |
| --- | --- | --- | --- | --- | --- |
| does nothing, only stays open | yes | yes | yes | yes | **opens its dialog, menu closes** |
| `preventDefault` | yes | yes | yes, marked cancelled | no | nothing |
| and `stopPropagation` | yes | yes | no | no | nothing |
| both, listening in capture | yes | no | no | no | nothing |

With any refusal the menu stays open and the focus is on the item. "Does nothing" is not an option: the action runs. Under `preventDefault` alone, an app's ordinary `onclick` still acts, as a tab marked `aria-disabled` already [does](../../../../decisions.md) by sending its command.

**A press on a `disabled` item** (observed) drops the focus to the page, leaves the menu open and the arrows dead. So does a press on the separator.

| Cure | Result in all three |
| --- | --- |
| cancel `pointerdown` on the menu | cures both |
| the same, only when not on an enabled item | cures both; an enabled item still shows `:active` |
| cancel `mousedown` | separator only |
| `pointer-events: none` on the item | cures neither |
| menu takes the focus back | cures both, needs a timer |

With each, a press outside and a press on an enabled item still close the menu.

**Legible** (observed, built stylesheet). The `<small>` inherits the item's disabled colour.

| Ratio | Light | Dark |
| --- | --- | --- |
| available item, at rest / under pointer | 17.22 / 14.88 | 11.81 / 16.54 |
| unavailable words and `<small>`, both states | 2.56 | 2.71 |
| `<small>` in `text.2` | 5.05 | 5.34 |
| `<small>` in `text.1` | 17.22 | 11.81 |

`text.2` is the quieter role that passes. The item's words stay at 2.56 and 2.71, so it still reads as unavailable; the reason becomes about twice as strong as the command it explains. WCAG 1.4.3 exempts text ["part of an inactive user interface component"](https://www.w3.org/TR/WCAG22/#contrast-minimum) (read). The reason is inside the button, so by the letter it is covered (reasoned), though no more readable for that.

**Forced colours** (observed, Chromium and Firefox, light and dark). Taking `aria-disabled` away changes 0 pixels: it looks available. A `disabled` item takes the system's grey and differs. This WebKit matches the media query and recolours nothing, so it says nothing.

## What surprised me

- Ten items, four unavailable (3, 5, 8, 10), to the last available one: Down takes 5 presses shipped, 8 reachable. Up, wrapping, takes 1 and 2. End lands on it shipped; reachable, End lands on an unavailable item and needs one Up. 
- The separator drops the focus too.
- `mousedown` fails on the very item, apparently because a disabled button gets pointer events and no mouse events (reasoned).

## What I could not settle

- What a screen reader says of the reachable item, or of the reason in its name. VoiceOver would settle it.
- Touch: whether cancelling `pointerdown` changes anything under a finger. A device would.
- An app's `keydown` or `pointerdown` listeners: untried.
- A real Windows contrast theme; installed Safari.
