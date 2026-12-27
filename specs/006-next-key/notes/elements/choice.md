# Checkbox, radio, switch: when to use a switch, and forced colours

## The answer

The document needs one sentence on when. Two kit examples show a switch beside a button that seems to decide it. In forced colours on and off give the same picture.

## What I saw

Runs: [element-choice.mjs](../../probes/element-choice.mjs), Playwright's Chromium 153.0, Firefox 155.0, WebKit 26.6. Forced colours emulated, Chromium and Firefox only.

**What the standards say.** All read.

- [WAI-ARIA 1.2](https://www.w3.org/TR/wai-aria-1.2/#switch): a switch is a kind of checkbox meaning on or off. Silent on timing.
- [ARIA in HTML](https://www.w3.org/TR/html-aria/#el-input-checkbox): `role="switch"` is allowed on a checkbox. Authors *must not* add `aria-checked` there. Silent on timing.
- [Authoring Practices](https://www.w3.org/WAI/ARIA/apg/patterns/switch/) (guidance): it is critical that the label does not change with the state. The two are often interchangeable. Silent on timing.

So "a switch acts at once" is our convention, as the recipe says.

**When.** Observed, all three: in a form a checkbox and a switch behave alike. Save sends both, nothing sooner; Reset returns both. A switch outside is never sent or reset. After Back all came back ticked (form restoration: Playwright rebuilds the page).

| Switch | What it does (read from the source) |
| --- | --- |
| `dev/choice.html`, "Notifications" under events | Acts at once: the page logs it |
| `dev/choice.html`, "In season" beside Search | Nothing; reads as waiting for Search |
| `dev/demo.html` and `examples/app`, "Remind me to use it" | In a form with Add. No `name`, so never sent; no script either |
| `dev/index.html` (two) and the other specimens in `dev/choice.html` | Nothing |
| BelType testbench, "Match lines first" (a button) | Acts at once |
| BelType studio, a yes-or-no value in the inspector | Commits on `change` |

practical-pig and tabularius have none (searched).

**Forced colours.** [CSS Color Adjust](https://www.w3.org/TR/css-color-adjust-1/#forced-colors-properties) computes `background-image` to `none` unless it holds a `url()` (read). The thumb is a gradient. Observed: on, off, disabled and right to left differ by no pixel, in both engines. Only the edge is left. Controls: the native checkbox still differs, and the switch differs in ordinary colours.

Each candidate overrode inside `@media (forced-colors: active)`. All kept role `switch`, size (29 by 16 px) and place. None names a colour.

| Candidate | On told from off | Right to left | Cost |
| --- | --- | --- | --- |
| `appearance: auto` | Both engines: a tick | **Harm: the tick is mirrored** | Looks like a checkbox |
| the same, plus `scale: none` | Both | Sound | Two declarations |
| `url("data:,")` added to the gradient | **Chromium only**; Firefox still computes `none` | Sound | Keeps the drawing |
| A 14 px border side as the thumb | Both | Sound, if the sides are physical | A half pill, weaker than a dot |
| Nothing | No | No | |

In the pictures the tick is the clearest, and far better than a lost thumb.

The shared `ring` rule changes no verdict. Without it Firefox shows no focus on any, and drawn switches have a doubled edge at rest.

**One glance each.**

- `aria-disabled="true"`: observed, the words grey, the box does not, and it still turns. The document does not say it still turns. Add "and it still turns: the app turns it back".
- A mixed box stays mixed after Reset (observed, all three), as the recipes say.

**Suggested sentence**, for `choice.md`: "Use a switch for what takes effect at once, outside a form's Save; what waits for a button is a checkbox."

By the brief's test the element is wrong on both counts. The examples to mend are "Remind me to use it" (a checkbox, with a `name`) and "In season" (a checkbox).

## What surprised me

- The brief's search result does not hold: BelType has two switches. Both act at once. The studio depends on insufferable 0.5.5 and its sheet does not restyle the switch, so it likely has the forced-colours fault (reasoned).
- The specification's `url()` exception fails in Firefox's emulation.
- The kit's shipped documents teach no rule about timing at all. Only the study's recipe.
- In Chromium's forced colours a disabled switch with a restored thumb looks like an enabled one. Firefox greys it.

## What I could not settle

- What a real Windows contrast theme paints, and whether installed Firefox honours `url()`. A Windows machine would settle both.
- What a screen reader says. Listening would settle it.
- WebKit has no forced colours to test.
- Whether the thumb should stay drawn or the platform take over: the author's choice.
