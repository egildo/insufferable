# Tooltip

A short hint beside the control that it explains, shown while the pointer rests on the control or the keyboard reaches it: `<insufferable-tooltip popover="hint">`, named by `interestfor` on the control.

**When not.** For anything the person needs, such as a limit or why a button is unavailable: a touch screen may never show it, so write it in sight. Only buttons and links can raise one; a [field](./field.md) has its own hint. Words with something to press go in a [popover](./popover.md).

In plain HTML, with what was tried: [help beside a field](https://codeberg.org/egildo/insufferable/src/branch/main/docs/recipes/help-beside-a-field.md).

```html
<button type="button" class="plain" aria-label="Search" interestfor="search-hint"><insufferable-icon name="search"></insufferable-icon></button>
<insufferable-tooltip id="search-hint" popover="hint">Search the notebook</insufferable-tooltip>
```

- **The control keeps its own name;** a tooltip adds to it. So it says more than the name: a hint of the same words is heard twice.
- **Not on a `disabled` button.** Neither the keyboard nor Chromium's pointer finds the hint there. With `aria-disabled="true"` both do.
- **Where the platform has `interestfor`** (in Chrome since 142), it shows and hides the tooltip, with the delays of the control's `interest-delay`, and the element only writes the roles. There one Escape closes the hint and, with it, the dialog or the menu under it.
- **Where it has not,** the element is the fallback: it shows the tooltip, with the same delays, when the pointer rests on the control or the keyboard reaches it, and hides it when either leaves or on Escape. A touch is ignored. A press on the control closes the hint, as a press elsewhere closes any, and one before the delay ends stops it from showing. As a hint it closes nothing else, and one Escape closes it and leaves the dialog or the menu under it. This is the only fallback code the kit carries; it stands there until the platform has the feature in every browser, and is then deleted.
- **It lets the pointer through,** in every browser. The pointer may go on to the hint and rest there; where the hint lies over another control, as over the next button of a column or the next item of a menu, it goes as the pointer comes to that control. A control is a link, a button, a field or a line that can be edited, a label, a disclosure's summary, an option, a tree's row or a splitter; one that names the same hint is another, and the row that holds the hint's own button is not. A panel or a heading that takes the focus is no control.
- **One hint may serve several controls.** It stands by the one that raised it, and moves as the pointer or the keyboard goes on to another. A control that is removed, as a chip's button is with its chip, takes the hint with it; one that is drawn again is another, and its hint comes back after the delay.
- **Light DOM,** as every element: the control finds the tooltip by id in the same tree.

Its page is [`dev/tooltip.html`](../../dev/tooltip.html), which links back here.

## Writes

- **`role="tooltip"`** on itself, unless it has a role already.
- **`aria-describedby`** on each control that names it, adding its id to any already there, so a screen reader hears the hint as the control's description. A control drawn later is given it as the hint first shows; one that writes it itself is heard from the first.
- **`popover="hint"`** when it has no `popover`, a bare one or `popover="auto"`, since either of those would close an open menu as it shows. A browser that does not know the hint kind reads it as a manual popover.

## Reads

- **`interestfor`** on the controls, naming the tooltip by its `id`.
- **No class.** It has one look.
- **On each control, its two delays,** `interest-delay-start` and `interest-delay-end`, which the platform reads, from the custom properties the fallback reads too.
- **The tokens:** the group `ins.tooltip`, in `tokens/tooltip.tokens.json`, and its part `ins.tooltip.trigger`, written on every control with `interestfor`: `motion.slow` (377 ms) before showing, so that a pointer passing over does not flash it, and `motion.fast` (144 ms) before hiding, so that the pointer may cross the gap to it. A slow one does not make it, in Chromium either.

## Sends

Nothing of its own. As a popover it sends the platform's `beforetoggle` and `toggle` as it shows and hides; neither bubbles.

## Default

Hidden. Shown, it is the inverse of the page: the text colour, `color.text.1`, for its ground and the page's, `color.surface`, for its words, so it keeps the page's contrast in either scheme and is never taken for part of it. It is small, in `typography.small`, its corners `radius.1` (8 px), padded `space.1` (5 px) above and below and `space.2` (8 px) along the line, at most `size.measure.1` (199 px) wide, the whole box with its padding, so that its words run a little narrower. It sits under its control, centred, `space.1` (5 px) apart, and flips above when there is no room. Near the window's edge it stays inside, `space.2` (8 px) from it (`ins.tooltip.edge`), and is no wider than the window less those two gaps; a word too long to fit breaks, and a chord of keys wraps between its keys. No transition: it appears at once. In forced colours, where its ground is taken away, it has an edge.

## States

Hidden and shown, both the platform's, reached by interest: the pointer resting on the control, or focus reaching it. Nothing an app writes sets either.

## Keyboard

Focus on the control, where the browser would ring it (`:focus-visible`), shows the hint after its delay, and Escape hides it; the platform does both, or the element where there is no `interestfor`.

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

Where the platform has `interestfor`, it shows and hides the tooltip without script, but nothing writes `role="tooltip"` or `aria-describedby`, so a screen reader does not hear the hint. Where it has not, the tooltip stays hidden.

## Not built

A hint with more than words in it, an arrow pointing at the control, a hint shown on a long press.
