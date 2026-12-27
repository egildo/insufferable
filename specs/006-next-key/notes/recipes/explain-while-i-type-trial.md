# Explain this while I keep typing: the trial

## The answer

If the person cannot answer without the words, they go on the page, named by `aria-describedby`, and stay as long as the field does. If they can go on without them, the words need to outlast one glance only when they are to be followed while typing: then `details`, which was still open after the person went back to the field. A `popover` suits a definition, because a click or tap back in the field closes it; a keyboard return does not.

Plain HTML answers this with no script. It stops at three places: help cannot be opened without leaving the field, the tooltip needs `interestfor` (Chromium only), and Chromium's own `interestfor` closes a dialog along with the hint.

## What I saw

[Specimen](../../recipes/explain-while-i-type.html), [probe](../../probes/recipe-explain-while-i-type-trial.mjs); it exits 0. Engines under Playwright: Chromium 153.0.8010.12, Firefox 155.0, WebKit 26.6. **Observed** in all three with script off unless said.

- **Observed.** `details`: open after a click and after a tap back in the field; typing went on.
- **Observed.** `popover`: closed by a click and by a tap outside. This is the contrary case.
- **Observed.** After Shift+Tab back to the field the popover was still open; Escape then closed it and focus stayed in the field.
- **Observed.** Shift+Tab back selected the whole value, so the next digit replaced it. Clicking back did not select it.
- **Observed.** At 320 by 256 px (400% zoom of 1280 by 1024) the popover did not cover the field. It sits mid-window by default; longer words would cover more.
- **Observed.** In a form, a button with `popovertarget` and no `type` submits and opens nothing. With `commandfor` and no `type` it does nothing at all. **Read**: the standard's [button activation](https://html.spec.whatwg.org/multipage/form-elements.html#the-button-element) returns early for that case. Write `type="button"`.
- **Observed.** In a modal dialog, `popover="auto"` and `"hint"` took one Escape each, then the dialog the next. With `"manual"` the first Escape closed the dialog. The opener, person or script, made no difference.
- **Observed.** `popover="bogus"` behaved as `manual`. **Read**: the [invalid value default](https://html.spec.whatwg.org/multipage/popover.html#attr-popover) is Manual.
- **Observed.** Chromium, `interestfor` with `popover="hint"` in a dialog: one Escape closed both, also when the dialog was opened by a real click and the button reached by Tab.
- **Observed.** Without script the `interestfor` hint appeared on focus in Chromium, not in Firefox or WebKit.
- **Read.** The standard advises putting a popover [right after its button](https://html.spec.whatwg.org/multipage/popover.html#attr-popover), for reading order.
- **Read.** WCAG [1.4.13](https://www.w3.org/TR/WCAG22/#content-on-hover-or-focus) asks of hover or focus content that it be dismissible, hoverable and persistent.
- **Read.** The APG [tooltip pattern](https://www.w3.org/WAI/ARIA/apg/patterns/tooltip/) calls itself unfinished, without consensus.
- **Read.** ARIA in HTML gives [`details`](https://www.w3.org/TR/html-aria/#el-details) and [`summary`](https://www.w3.org/TR/html-aria/#el-summary) no role worth adding.
- **Read.** [Browser compatibility data](https://github.com/mdn/browser-compat-data/blob/main/html/global_attributes.json) gives `popover="hint"` in full from Chrome 151, Firefox 153, Safari 27.3; Chrome 133 to 150 and Firefox 149 to 152 had an older, inconsistent form. `interestfor`: Chrome 142, no other.

## What surprised me

- The oldest browser that knows `hint` does not decide the map's repair. A browser that does not know the word treats it as `manual`, which is what the kit writes there today (**reasoned** from the invalid value default). The risk left is the older partial `hint` in Chrome 133 to 150 and Firefox 149 to 152. The comment in [tooltip.ts](../../../../src/components/tooltip.ts) says otherwise, against the standard.
- "The popover closes when a finger returns" is true of pointers only.
- [popover.md](../../../../src/components/popover.md) shows its opener with no `type`. Copied into a form, it is dead.

## What I could not settle

- Long press on a real phone. A phone would settle it; emulated tap is not a finger.
- What a screen reader says for the description and the open popover. One screen reader pass would settle it. Descriptions were read only in Chromium, in the [earlier note](../map/telling-beside-the-work.md).
- How the partial `hint` versions behave with Escape. Those builds would settle it.
- Why Chromium's `interestfor` closes two layers. **Reasoned**, untested: the standard [groups close watchers](https://html.spec.whatwg.org/multipage/interaction.html#close-requests-and-close-watchers) made without a fresh user action, and an interest may not count as one.
- The kit states no oldest supported browser that I found. The author would have to name one.
