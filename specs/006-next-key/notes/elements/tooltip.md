# Tooltip: the least fallback

Chromium 153, Firefox 155, WebKit 26.6 under Playwright. **Observed** in [element-tooltip.mjs](../../probes/element-tooltip.mjs), which holds the patches, unless marked.

## The answer

Use `hint`, let the pointer rest on the hint, and show on focus only under `:focus-visible`. The test for hint support can be deleted, so the code ends shorter than shipped. The Escape listener must stay for browsers without hints, and a slow pointer still loses the hint in the gap, in Chromium too.

## What I saw

**Deletion.** An unknown `popover` value is already a manual popover ([read](https://html.spec.whatwg.org/multipage/popover.html#attr-popover), and observed with a made-up value). So the element need only add `popover="hint"` where missing, and `native` need only ask for `interestForElement`.

**Escape**, `hint` shipped against patched:

- Inside a dialog or popover, or on an open menu's opener, Firefox and WebKit then take two presses, one for each layer. Shipped, one press closed both, except Firefox's menu, where the hint outlived the menu.
- Showing the hint closed none of them.
- Two hints could be up at once; with `hint`, one.
- With `hint`, removing the element's listener changed nothing in these three. **Read** ([compat data](https://github.com/mdn/browser-compat-data)): hints arrive in Firefox 153 and Safari 27.3. Older ones would have no Escape at all.
- Chromium closes both on one Escape, patched or not, key in between or not.

**Pointer.** Treating the hint as its control's own place (one line) lets the pointer rest there in Firefox and WebKit; Escape and leaving still remove it. At 1px every 60ms it vanished in all three engines, Chromium included: 5px of gap outlasts the 144ms delay. With the gap set to zero it survived.

Against [WCAG's three](https://www.w3.org/TR/WCAG22/#content-on-hover-or-focus): dismissed, yes; reached, only at ordinary speed; lasting, not always. A focused control's hint goes when the pointer passes and leaves, and a hovered one's when focus leaves, as in Chromium.

**Tap.**

| | shipped | `:focus-visible` (1 line) | remember the touch (about 10) |
| --- | --- | --- | --- |
| Tap on a button | shows in Firefox | nothing | nothing |
| Tap on a text field | shows in Firefox, WebKit | still shows | nothing |
| Tab | shows | shows | shows |
| Focus back from a dialog, Firefox | shows | only after keys | not after a tap |

A click with the mouse resting shows the hint everywhere, and Chromium shows it when a dialog returns the focus. **Read**: `interestfor` belongs to buttons and links only, and Chromium ignored the field. Matching only those would cure the field without a memory (**reasoned**).

**Said twice.** Shipped, Chromium's description repeats the name, "Settings". With the element leaving the attribute out it is empty; longer hints and existing `aria-describedby` survive. I found no rule on repetition in [ARIA](https://www.w3.org/TR/wai-aria-1.2/#aria-describedby) or the [naming practice](https://www.w3.org/WAI/ARIA/apg/practices/names-and-descriptions/). The [tooltip pattern](https://www.w3.org/WAI/ARIA/apg/patterns/tooltip/) is unfinished. A better example ("Settings of this notebook") costs no code and teaches more.

**Seen.** In forced colours (Chromium, Firefox) the shipped hint has no edge. A transparent `outline`, drawn inward, gives one and keeps 111.9 by 29.5; a border adds 2px each way. At 320 by 256, nine positions, the patched hint was whole and clear of its control.

**Late controls.** Not described, in any engine; the hint still shows. Practical-pig's hinted buttons are all in the markup (**read**).

**Disabled.** "Nothing to undo" on `disabled`: no key and no tap anywhere; the pointer shows it in Firefox and WebKit, not in Chromium. With `aria-disabled`: key and pointer everywhere, tap nowhere once patched. So practical-pig's sentence is now visible to no one using Chrome.

**Lines.** `tooltip.ts` 107 to 104 with all patches, `tooltip.css` 35 to 37.

## What surprised me

- A plain `title` does not serve: keyboard and touch users commonly never see it (**read**, [HTML](https://html.spec.whatwg.org/multipage/dom.html#the-title-attribute)).
- No hint loses the shortcut letters, "3D only" and the Undo reason.
- Chromium, the model, fails the slow pointer itself.

## What I could not settle

- Older Firefox and Safari, WebKit's forced colours, real fingers, real Windows contrast, any screen reader.
- The [earlier note](../map/telling-beside-the-work.md) saw Chromium describe from `interestfor` without script; I did not.
