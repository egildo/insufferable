# Slider: scout's note

## The answer

The map's *keep* does not hold in forced colours: Chromium draws the kit's slider as an empty rounded box, with no thumb and no track. A transparent outline inside each part brings both back and changes no pixel in ordinary colours. Target size, arrows, height and name hold; The demo and `slider.md` need small corrections.

## What I saw

[Probe](../../probes/element-slider.mjs): Chromium 153, Firefox 155, WebKit 26.6 under Playwright. [Picture](./slider-forced.png), before (`kit`) and after (`both`).

![The slider in forced colours at 20, 80 and disabled](./slider-forced.png)

**Forced colours**

- **observed** Chromium: the kit's slider differs by 4 pixels between 20 and 80. The bare one shows both parts. What remains is the transparent focus ring, painted at rest.
- **observed** Firefox keeps the author's colours under emulation: thumb shown, track lost. WebKit changes nothing under emulation. Neither says much.
- **read** Background, border and outline colours are [forced](https://www.w3.org/TR/css-color-adjust-1/#forced-colors-properties); only a background keeps its transparency.
- **observed** The cure shows the position in Chromium, light and dark. Zero pixels differ in ordinary colours, three engines, at rest, hover, focus and disabled. The control, a 15px thumb, differs.

```css
input[type=range]::-webkit-slider-thumb { outline: calc(var(--ins-size-box) / 2) solid transparent; outline-offset: calc(var(--ins-size-box) / -2) }
input[type=range]::-webkit-slider-runnable-track { outline: calc(var(--ins-size-dot) / 2) solid transparent; outline-offset: calc(var(--ins-size-dot) / -2) }
input[type=range]:disabled::-webkit-slider-thumb { outline-width: 2px; outline-offset: -2px } /* a hollow ring */
/* and the same three for ::-moz-range-thumb and ::-moz-range-track, each in its own rule */
```

- **observed** A transparent *border*, as briefed, also shows, but moves pixels in Chromium and WebKit (about 200).
- **observed** `forced-color-adjust: none` is not needed, and would override the person's theme.
- **observed** Without the third rule, a disabled slider looks enabled in Chromium.

**Room for a finger**

- **read** [2.5.8](https://www.w3.org/TR/WCAG22/#target-size-minimum), required at level AA: a target is 24 by 24 px, unless a 24 px circle on its centre touches no other target or such circle; or another control does the job; or it sits in a line of text; or the browser sizes it, unmodified; or its form is essential. A whole slider is one target. The [understanding page](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html) only advises 24 px where spacing already excuses.
- **reasoned** The kit sets the height, so the browser exception is out.
- **observed** At 390 px the input is 16 px tall, ordinary and compact alike. No circle touches anything in `dev/slider.html`, `dev/index.html`, the recipe page (which loads no kit), or a rebuilt practical-pig toolbar (nearest target 14 px, two rows).
- **observed** A press on the label changes no value. It is no extra target.
- **observed** At 24 px (`--ins-slider-block-size: 1.5rem`) the drawing is identical, each slider adds 8 px to a form, and the toolbar does not grow. Not needed.
- **reasoned** Two sliders stacked with nothing between would need an 8 px gap.

**What the page says**

- **observed** Right to left, WebKit's arrows do not turn, with or without the kit. The browser's.
- **observed** With the kit, no engine draws the `datalist` marks. Chromium and Firefox still pull a click towards 500. The bare slider draws them there.
- **observed** Thumb on the surface is 7.70:1 light, 8.37:1 dark (7.83 and 6.64 on raised). `slider.md`'s 5.1 and 5.8 are out of date. Its 1.3, 1.3 and 1.16 are right.
- **observed** Chromium's tree: the name is the label's text, with the `output` outside or inside the label. The `output` is not in it.
- **read** An `output` is itself labelable, so a `label` round a range and an `output` is [not valid HTML](https://html.spec.whatwg.org/multipage/forms.html#the-label-element). Keep the recipe's form.

## What surprised me

The marks are invisible and still act.

## What I could not settle

- What is spoken for `aria-valuetext`: the tree showed "1200", and showed nothing on a `div` control either. A screen reader would settle it.
- A real Windows contrast theme, installed Firefox and Safari, a finger.

## For the lead

- **Proposed:** change, the rules above in `slider.css`; remove `list` and the `datalist` from the demo; put the ratios right in `slider.md`.
- **What would break it:** the shared forced-colours repair of the ring removing transparent outlines from these parts.
- **Elsewhere:** that repair should also take the box Chromium draws round every slider at rest. practical-pig's `#cutbox` holds its `output` inside the `label`.
