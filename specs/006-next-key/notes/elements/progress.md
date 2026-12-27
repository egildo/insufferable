# Progress bar: scout's note

## The answer

Both. In the sheet, busy looks finished in Firefox, the light ignores less motion, and Chromium draws no bar in forced colours. The document lacks four things.

## What I saw

[Probe](../../probes/element-progress.mjs): Chromium 153, Firefox 155, WebKit 26.6 under Playwright. **observed** unless marked.

**1. Busy against done: holds, Firefox only.** Halfway through the sweep, busy and 100 are one picture. With this, busy differs from 0, 40 and 100; no pixel changes at 0, 20, 40, 80 or 100.

```css
progress:not(.spinner):indeterminate::-moz-progress-bar { background: none; }
```

At the start of each cycle the light is off the track, so busy equals 0 in Chromium and WebKit.

**2. Less motion: holds; the cause is right.** `ins-sweep` still runs. This rule, of equal weight and later, stops it:

```css
@media (prefers-reduced-motion: reduce) {
  progress:not(.spinner):indeterminate { animation: none; background-position: 50% 0; }
}
```

- **A trap:** if the kit's selector `progress:indeterminate` is *replaced* rather than joined, the spinner turns again. `progress:indeterminate, progress:not(.spinner):indeterminate` keeps both still.
- Spinner and busy button stay still; with ordinary motion all move.
- The still light covers the middle, 30% to 70%, fading at both ends, strongest at the centre. It differs from 0, 40 and 100. Unlike a value, it does not start at the left.
- Firefox also needs the rule in 1, or the still bar equals 100.

**3. Forced colours: holds in Chromium, worse than reported.** 0, 20, 80, 100 and busy are all blank. A native `<progress>` without the kit tells them apart: our fault. **Does not hold in Firefox** for values; busy still equals 100.

Trial A, transparent border; B uses `outline: 1px solid transparent; outline-offset: -1px` instead.

```css
progress:not(.spinner) { border: 1px solid transparent; }
progress:not(.spinner)::-webkit-progress-value { border: 1px solid transparent; }
progress:not(.spinner)::-moz-progress-bar { border: 1px solid transparent; }
```

Trial C, system colour:

```css
@media (forced-colors: active) {
  progress:not(.spinner)::-webkit-progress-value { background-color: CanvasText; }
  progress:not(.spinner)::-moz-progress-bar { background-color: CanvasText; }
}
```

| | Draws | Ordinary colours |
| --- | --- | --- |
| A border | Outlined track, value as a second ring inside. A stray nub at 0; in Chromium also when busy | **Changes pixels**; height stays 8 |
| B outline | Outlined track. Chromium's value is a hollow ring, hard to see at 100; no nub | Unchanged |
| C system colour | Solid value. Chromium: no track, so 0 is nothing | Unchanged |

No trial draws the busy light: forced colours removes gradients. Busy looks like 0, or like nothing under C. In Firefox, busy equals 100 under all three unless rule 1 is added (with C, busy then equals 0).

Also tried: B on the track alone, with C and rule 1, draws an edged track and solid value in both; busy equals 0.

**4. The name: holds for practical-pig's form.**

| Form | Chromium's own tree: name, value | Firefox, WebKit (Playwright's computation): name |
| --- | --- | --- |
| `<label>Upload <progress value="40">` | "Upload", 40 | "Upload" |
| `<label>3 of 12 pairs tested <progress value="3">` | the sentence, 3 | the sentence |
| `<progress value="3"> 3 of 12 pairs tested` | **empty**, 3 | none |
| `aria-labelledby` on a sentence | the sentence, 3 | the sentence |
| no value / `value="0"` | no value / 0 | not shown |

A figure in the label is in the tree twice, as words and number; whether it is spoken twice is unknown. **read**: `clashProgress()` also replaces the element each step.

**5. The end: holds.** **read**: HTML's [progress](https://html.spec.whatwg.org/multipage/form-elements.html#the-progress-element) is determinate or indeterminate, nothing else. ARIA's [progressbar](https://w3c.github.io/aria/#progressbar) has no finished, stopped or failed state, requires a name, and is not among the [live region roles](https://w3c.github.io/aria/#live_region_roles). `progress.md` lacks all four: zero is not unknown; the bar needs a name (said only for the spinner); a change may not be spoken; a failed task must take the bar away. Its reduced-motion sentence is false today.

## What surprised me

The Chromium fault is total.

## What I could not settle

Screen readers; a real Windows contrast theme; whether the still light reads as "half done".
