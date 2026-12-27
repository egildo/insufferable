# Heard and kept

## The answer

The separating fact is what the person loses if the words go by unread: nothing (a toast), something needed for the next step (it stays beside its subject), something that cannot wait (an alert), or something wanted later (the app keeps it). The copied toast example breaks its promise: with focus on Undo, moving the pointer away removes the toast.

Probe: [telling-heard-and-kept.mjs](../../probes/telling-heard-and-kept.mjs), in Chromium 153, Firefox 155 and WebKit 26.6 under Playwright.

## What I saw

**The example, all three engines.**

- **observed** An untouched toast goes on time. Held by pointer and focus, it stays.
- **observed** Take only the pointer away: gone within 3.5 s, focus falls to the page body. `toast.md` says the time-out stops while pointer *or* focus is on it.
- **observed** Pointer away, then focus away, then pointer back: the toast goes under the pointer. The first timer was overwritten and never cleared.
- **observed** Undo is three Tab presses from "Save the recipe" (Option+Tab in WebKit).
- **observed** Undo does nothing: it has no handler.
- **observed** After Dismiss by Enter, focus is on the body.
- **read** WCAG [2.2.1](https://www.w3.org/TR/WCAG22/#timing-adjustable) offers turning off, adjusting or extending. **reasoned** Pausing under pointer or focus is not one as worded. Wrong if content available elsewhere sets no time limit.

**Under a modal dialog.**

- **observed** Outside the dialog, plain or `popover="manual"`: the button takes no click or focus. In Chromium it is also absent from the browser's accessibility tree; other engines' trees are unknown.
- **observed** A popover opened at load is dimmed under the backdrop. Hidden and shown again after the dialog, it is drawn bright above it and is still dead.
- **observed** A region inside the dialog is clickable, focusable and, in Chromium, in the tree.

**Roles inside roles** (read, not observed).

- **read** `status` and `alert` are [atomic](https://www.w3.org/TR/wai-aria-1.2/#aria-atomic) by default; assistive technology looks up to the first ancestor that sets it. I found no rule for nested live regions in ARIA 1.2 or Core-AAM.
- **reasoned** A plain toast has none of its own, so a second one may bring the whole region, first toast and button names included. An alert toast stops at itself. Unsure: whether a role's default counts as "set".
- **read** HTML's [`output`](https://html.spec.whatwg.org/multipage/form-elements.html#the-output-element) is for results of calculations or user actions.

**A burst.**

- **read** No documented rate: unknown. [TetraLogical](https://tetralogical.com/blog/2024/05/01/why-are-my-live-regions-not-working/) and [Roselli](https://adrianroselli.com/2026/01/live-region-support.html) test screen readers with single messages, not bursts, as far as I read.
- **read** ARIA lets assistive technology [combine changes](https://www.w3.org/TR/wai-aria-1.2/#aria-atomic) in an atomic region, and assertive ones may clear the queue. MDN says of [`ariaNotify()`](https://developer.mozilla.org/en-US/docs/Web/API/Element/ariaNotify) that normally only the latest is spoken.
- **read** `ariaNotify()` is in Chrome and Edge 141, Firefox 150, Safari 27 ([compatibility data](https://github.com/mdn/browser-compat-data/blob/main/api/Element.json)).

**The history.**

- **observed** Lines appended below leave the reader's place alone in all three. Two old lines removed above also held. Control: a line inserted at the very top moves it.
- **observed** A plain box does not follow new lines. Three lines of script do; so does `column-reverse`, with none.
- **observed** `role="log"` on the `ol` removes the list and its items from Chromium's tree, leaving `log`.
- **read** [ARIA in HTML](https://www.w3.org/TR/html-aria/#el-ol) does not allow `log` on `ol`.

**Undo an hour later.**

- **observed** [A list with one form per removed batch](../../probes/telling-heard-and-kept-history.html) still posts Restore after a reload, with scripts off. The server must hold the batch.

## The four pieces of news (reasoned)

| News | Announced | Stays on the page | Kept |
| --- | --- | --- | --- |
| Recipe saved | politely | nothing needed | if the app keeps a history |
| Batch removed | politely | or somewhere reachable: the way back | the batch itself |
| Price changed | politely; urgent only if they are acting on that price | the new value, beside the price | the old value |
| This morning's events | no | no | yes, by the app |

## What surprised me

The re-shown popover looks usable and is not. The APG [advises against vanishing alerts](https://www.w3.org/WAI/ARIA/apg/patterns/alert/); the example's vanish.

## What I could not settle

- What screen readers say for nesting and bursts: run NVDA, JAWS and VoiceOver.
- Firefox's and WebKit's trees under the dialog: use an accessibility inspector.
- Installed Safari's scroll anchoring.
