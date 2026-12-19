# Tooltip

A short hint beside the control that explains it: `<insufferable-tooltip popover="hint">`, named by `interestfor` on the control.

```html
<button class="plain" aria-label="Search" interestfor="search-hint"><insufferable-icon name="search"></insufferable-icon></button>
<insufferable-tooltip id="search-hint" popover="hint">Search the notebook</insufferable-tooltip>
```

- **Never where a person learns something they need.** The control keeps its own name; a tooltip adds to it, and a touch screen may never show it.
- **Where the platform has hints** (`interestfor` and `popover="hint"`, in Chrome since 142), it shows and hides the tooltip, with the delays of the control's `interest-delay`, which are tokens (`ins.tooltipTrigger`, 377 ms before showing and 144 ms before hiding, written on every control with `interestfor`). The element only writes `role="tooltip"` and `aria-describedby` on each control that names it.
- **Where it has not,** the element is the fallback: the tooltip becomes a manual popover, and the element shows it, with the same delays, when the pointer rests on the control or focus reaches it, and hides it when either leaves or on Escape. A touch is ignored. This is the only fallback code the kit carries; it stands there until the platform has the feature in every browser, and is then deleted.
- **The surface** is the inverse of the page: the text colour for the ground and the page's for the text (`ins.tooltip`), small, at most `ins.size.measure.1` wide. It sits under its control, centred, and flips above when there is no room.
- **No transition:** a tooltip appears at once.
