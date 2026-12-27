# Popover and menu in a small window

Probe: [element-popover.mjs](../../probes/element-popover.mjs). Every cure's CSS is in it.

## The answer

The shared rule does not serve at 320 by 256: a tall popover or menu runs below the window and does not scroll. A cap by the window's height, with scrolling, cures both and leaves 1280 by 800 as it was; a smallest width cures the squeeze at the end of a line.

```css
box-sizing: border-box;
max-block-size: calc(100dvh - 2 * var(--ins-space-1));
overflow: auto;
min-inline-size: min(16rem, calc(100vw - 1rem));
```

## What I saw

**Observed** in Playwright: Chromium 153, Firefox 155 and WebKit 26.6, unless marked. Cases: button at start, middle and end of the line; top, middle, low (11rem above the foot) and bottom of the window; both directions (mirrored).

Boxes: x, y, width × height, Chromium, left to right. "Capped" is the four lines above.

| Case | Shipped | Capped | Percentage cap |
| --- | --- | --- | --- |
| 1280×800 popover, low, start | 8,389 521×230, turned up | same | 8,663 521×132, stays below |
| 1280×800 menu, low, start | 8,323 259×296, turned up | same | 8,663 259×132 |
| 390×700 popover, middle, centre | 172,321 218×374, covers button | 134,365 256×302 | 172,365 218×330 |
| 320×256 popover, top, end | 233,5 87×1094, lost | 64,5 256×246 | 0,39 312×212 |
| 320×256 menu, top, end | 61,5 259×296, lost | 61,5 259×246 | 53,39 259×212 |
| 320×256 menu wrapping, top, end | 230,5 90×858, lost | 64,5 256×246 | 53,39 259×212 |

- **Shipped:** every case at 320×256 had something outside the window and a last control that could not be pressed. None did at 1280×800 or 390×700.
- **Firefox's menu** lay from 267 to 526 across 320. Chromium and WebKit pushed it back inside.
- **Capped:** nothing outside, nothing unpressable, at any size. At 320×256 it always covers its button.
- **A percentage** means the height of the space `position-area` gives, not the window. With the 5px margins subtracted, the popover shrinks in place and no longer turns upward. With them forgotten, it never fits any fallback, and at the bottom becomes a 14px sliver.
- **`position-try-order: most-block-size`** with the percentage keeps the 1280 boxes in Chromium only.
- **A 20rem floor** on the percentage cap enlarges small popovers. **More fallbacks** uncover the button at 390, and reach nothing more. **A centred sheet** below 30rem works, but is a second layout.
- **Menu items may wrap** without a cure at 1280 and 390. At 320 they need both the cap and the smallest width, or the menu is 90px wide.

**Reaching it without a cure.** On a long page, focusing the last control left it below the window in Chromium and Firefox. WebKit scrolled it into view. Wheel or page scroll carried it along with its button and reached the rest. So the harm is to the keyboard, short pages and sideways.

**The smaller things**

- **Name and role.** Chromium's tree gives the example `group`, named by its heading. The same `div` without `popover` is `generic`. [HTML-AAM](https://w3c.github.io/html-aam/#att-popover) maps the attribute to no role (**read**), and ARIA [prohibits naming](https://w3c.github.io/aria/#namefromprohibited) `generic` (**read**). Firefox and WebKit: **unknown**.
- **In a form,** the opener without `type` does nothing: no opening, no sending. HTML says so for a button with `command` ([button](https://html.spec.whatwg.org/multipage/form-elements.html#the-button-element), **read**). Send, without `type`, sends.
- **Tab out** leaves the popover open. The recipe's `focusin` line closes it and keeps the typed words. It also closes it on any move elsewhere, including back to the field it explains, or into a menu placed beside it (**reasoned**).
- **Nested popover or menu:** one Escape closed one.
- **Without anchor positioning** (the `@supports` block removed) it opens at the top left corner and covered the button there.

## What surprised me

The obvious cure, `max-block-size: 100%`, takes away the upward turn.

## What I could not settle

- Real browsers, a real zoom to 400%, and a finger.
- Whether a specification promises that an overflowing popover is pushed back inside the window. I only saw it.
- Very long unbroken words, which could still widen the panel.
