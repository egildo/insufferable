# Menu, as it opens and closes

## The answer

The menu can keep her place with no line from the app: close in the capture phase before the item acts, focus `event.source` at its own `beforetoggle`, and name itself after that source when it is a button. Closing at once where the listener is now is not enough. Writing `type="button"` on items would break items that send today.

## What I saw

Observed means [the probe](../../probes/element-menu.mjs), in Playwright's Chromium 153.0, Firefox 155.0 and WebKit 26.6, shipped and patched. A is the capture listener, B today's listener without the `setTimeout`.

**Closing first** (observed; Enter, Space and click agree). Focus after a dialog opened by the item, then Escape:

| The dialog is opened by | shipped | B | A |
| --- | --- | --- | --- |
| `command="show-modal"` | body | opener | opener |
| a listener on the item | body | **body** | opener |
| a listener on `document` | body | opener | opener |

- Under A and B every item acts and the app learns which, including custom commands, `form="…"`, row removal and a focus moved elsewhere.
- An item that opens another popover fails as shipped. A and B cure it.
- Under A the app's listener finds the focus on the opener, not the item. A removed row still ends on the body.

**A clicked opener** (observed).

- As shipped, WebKit ends on the body after Escape. `tabindex="0"` or focusing the source returns to the opener. For a dialog, either cure needs A too.
- No item draws a ring after a click. After Escape, Chromium rings the opener already as shipped; WebKit does with either cure.
- No source, or a `tr` without `tabindex`: nothing changes. A focusable row or a button takes the focus and gets it back, even from a field.
- A source off screen: plain `focus()` scrolls to it in Chromium and Firefox; `preventScroll` stops that. WebKit scrolls even as shipped.

**The name** (observed).

- `source` on `toggle` works in all three. Click, Enter and Down on the second of three openers name the menu after it; today it takes the first's name.
- The naive patch writes the id `m-opener` on two buttons; it must be made unique.
- A third opener pressed while open: Chromium and Firefox reopen from it, renamed under the patch; WebKit only closes.
- One opener: same name and id as today.
- Chromium reports all openers expanded, patched or not.

**A key already taken** (observed).

- With the `defaultPrevented` return, Down in a `grid` (last row too) or vertical toolbar no longer opens; Enter still does.
- Shipped, Alt, Control and Meta are cancelled with Up and Down on the opener, and with Up, Down, Home and End inside. An early return cancels none.

**In a form** (observed).

| Item | shipped | `type="button"` on all without `type` | ... except those with `form` |
| --- | --- | --- | --- |
| no `type`, no `command` | sends | does not | does not |
| `commandfor`, no `type` | **nothing happens** | command runs | command runs |
| `form="…"`, no `type` | sends | **does not** | sends |
| `value`, in `form method="dialog"` | closes the dialog | **does not** | **does not** |

**`aria-haspopup`** (read). The Authoring Practices' [menu button](https://www.w3.org/WAI/ARIA/apg/patterns/menu-button/#wai-ariaroles,states,andproperties) gives the button `aria-haspopup`, as guidance. [WAI-ARIA 1.2](https://www.w3.org/TR/wai-aria-1.2/#aria-haspopup) does not require it; if written, it must match the popup's role. In [Chromium's tree](https://chromium.googlesource.com/chromium/src/+/refs/heads/main/third_party/blink/renderer/modules/accessibility/ax_object.cc) the button's role becomes pop-up button, on a Mac `AXPopUpButton`, with "open" as its action. Observed: the tree has `hasPopup: menu` only with the attribute.

## What surprised me

- Closing first does not disturb practical-pig. It listens on the menu itself (`app/pick.html`, lines 760 and 952); its `toggle` listener, which clears `FILE` (line 957), runs later. A copy heard its item and kept the row (observed).
- The name patch does disturb it: a row as source (line 942) becomes the menu's name and overrides the app's `aria-label` (observed on the copy). Counting only a button that names the menu in `commandfor` should cure it (reasoned, not run).

## What I could not settle

- Installed Safari, and what a screen reader says with `aria-haspopup`.
- A focused source may show its tooltip, or take the focus although the app cancels `beforetoggle` (reasoned).
- Under A an app's `stopPropagation` on the item no longer keeps the menu open (reasoned).
