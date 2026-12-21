# Tooltip

A short hint beside the control that explains it: `<insufferable-tooltip popover="hint">`, named by `interestfor` on the control.

```html
<button class="plain" aria-label="Search" interestfor="search-hint"><insufferable-icon name="search"></insufferable-icon></button>
<insufferable-tooltip id="search-hint" popover="hint">Search the notebook</insufferable-tooltip>
```

- **Never where a person learns something they need.** The control keeps its own name; a tooltip adds to it, and a touch screen may never show it.
- **Where the platform has hints** (`interestfor` and `popover="hint"`, in Chrome since 142), it shows and hides the tooltip, with the delays of the control's `interest-delay`, and the element only writes the roles.
- **Where it has not,** the element is the fallback: the tooltip becomes a manual popover, and the element shows it, with the same delays, when the pointer rests on the control or focus reaches it, and hides it when either leaves or on Escape. A touch is ignored. This is the only fallback code the kit carries; it stands there until the platform has the feature in every browser, and is then deleted.
- **Light DOM,** as every element: the control finds the tooltip by id in the same tree.

Its page is [`dev/tooltip.html`](../../dev/tooltip.html), which links back here.

## Writes

- **`role="tooltip"`** on itself, unless it has a role already.
- **`aria-describedby`** on each control that names it, adding its id to any already there, so a screen reader hears the hint as the control's description.
- **`popover`:** `popover="manual"` where the platform has no hints, so that the element can show it; `popover="hint"` where the platform has them and the attribute is missing.

## Reads

- **`interestfor`** on the controls, naming the tooltip by its `id`.
- **No class.** It has one look.
- **On each control, its two delays,** `interest-delay-start` and `interest-delay-end`, which the platform reads, from the custom properties the fallback reads too.
- **The tokens:** the group `ins.tooltip`, in `tokens/tooltip.tokens.json`, and its part `ins.tooltip.trigger`, written on every control with `interestfor`: `motion.slow` (377 ms) before showing, so that a pointer passing over does not flash it, and `motion.fast` (144 ms) before hiding, so that the pointer may cross the gap to it.

## Sends

Nothing of its own. As a popover it sends the platform's `beforetoggle` and `toggle` as it shows and hides; neither bubbles.

## Default

Hidden. Shown, it is the inverse of the page: the text colour, `color.text.1`, for its ground and the page's, `color.surface`, for its words, so it keeps the page's contrast in either scheme and is never taken for part of it. It is small, in `typography.small`, its corners `radius.1` (8 px), padded `space.1` (5 px) above and below and `space.2` (8 px) along the line, at most `size.measure.1` (199 px) wide, the whole box with its padding, so that its words run a little narrower. It sits under its control, centred, `space.1` (5 px) apart, and flips above when there is no room. Near the window's edge it stays inside, `space.2` (8 px) from it (`ins.tooltip.edge`), and is no wider than the window less those two gaps; a word too long to fit breaks, and a chord of keys wraps between its keys. No transition: it appears at once.

## States

Hidden and shown, both the platform's, reached by interest: the pointer resting on the control, or focus reaching it. Nothing an app writes sets either.

## Keyboard

Focus on the control shows the hint after its delay, and Escape hides it; the platform does both, or the element where the platform has no hints.

## Focus

The hint never takes the focus; the control keeps it, and draws its own ring.

## Right to left

Nothing of its own. It is centred under its control, so nothing mirrors.

## Contrast

The pairs it forms, in light and in dark, measured on the hex values of the built stylesheet with `contrast` from `src/color.ts`. Those marked as gated are in the contrast gate, `src/color.ts`, which refuses a theme that breaks them.

| Pair | Owes | Light | Dark | |
|---|---|---|---|---|
| `surface` on `text.1`, its words | 4.5 | 16.92 | 14.88 | gated, as `text.1` on `surface` |

## Without script

Where the platform has hints, it shows and hides the tooltip without script, but nothing writes `role="tooltip"` or `aria-describedby`, so a screen reader does not hear the hint. Where it has not, `popover="hint"` is a value it does not know, the tooltip stays hidden, and nothing shows it.

## Not built

A hint with more than words in it, an arrow pointing at the control, a hint shown on a long press.
