# Meter, what the scout saw

## The answer

Not in Firefox: the browser's own green, yellow, red and grey cover the tokens. The fault is in the sheet. The obvious repair (`background-image: none`) cures them, but under Playwright's forced colours the gradient is all that draws the meter, so alone it makes the meter vanish. On a value exactly at a boundary, Firefox chooses a worse part than Chromium and WebKit.

## What I saw

[`element-meter.mjs`](../../probes/element-meter.mjs): Chromium 153, Firefox 155, WebKit 26.6; screenshot pixels against painted tokens.

**Colour, sheet**

- **observed** Chromium and WebKit draw `ok`, `warn`, `danger` correctly, light and dark.
- **observed** Firefox draws none of them: `#77aa33`, `#ddbb33`, `#dd4444` under a highlight, and a `#cccccc`-`#ededed` track in both schemes.
- **observed** Clearing the image on `::-moz-meter-bar` cures the value only. The track needs it cleared on `meter` too. Then all match, and nothing else is left over. Chromium and WebKit are unchanged to the pixel.
- **read** Firefox's [`forms.css`](https://raw.githubusercontent.com/mozilla-firefox/firefox/main/layout/style/res/forms.css) puts gradients on both.

**Forced colours, sheet**

| 20 against 80 | Chromium | Firefox |
| --- | --- | --- |
| kit today | length survives; no track | looks unforced, gradient included |
| native, no kit | length, outlined track | length, outlined track |
| image cleared | as today | **all white: nothing** |
| image cleared, transparent borders | length, outlined track | length, as a thin outline only |
| image cleared, system colours when forced | length, outlined track | length, solid |

- **observed** In Chromium the value stays dark and the track turns white. At 0 the kit's meter is invisible; a native one still shows its outline.
- **observed** Transparent borders also change ordinary pixels (same colour and length). The last row's rule, inside `@media (forced-colors: active)`, does not: `meter { border: 1px solid CanvasText }` and `meter::-moz-meter-bar { forced-color-adjust: none; background-color: CanvasText }`.

**Regions**

- **read** The [standard](https://html.spec.whatwg.org/multipage/form-elements.html#the-meter-element): `low` defaults to the minimum, `high` to the maximum, `optimum` to the midpoint of the whole range. It does not say who owns a value equal to `low` or `high`.
- **observed** 16 of 20 used and 4 of 20 free (`low=2 high=6 optimum=20`) are both `warn` everywhere.
- **observed** At exactly `low` with a low optimum (14 kg used), or exactly `high` with a high one (6 kg free): `ok` in Chromium and WebKit, `warn` in Firefox. I expected `ok`. **read** Firefox's [source](https://raw.githubusercontent.com/mozilla-firefox/firefox/main/dom/html/HTMLMeterElement.cpp) compares strictly there.
- **observed** No `low`, `high`, `optimum` at 100%: `ok`, as expected. A full store looks good.
- **observed** No `optimum`: the direction depends on where `low` and `high` sit about the midpoint. At 20 of 20, 14/18 gives `danger`, 2/6 `ok`, 6/14 `warn`.

**Ends**

- **observed** Track against ground: 1.28 (light page), 1.31 (light card), 1.68 (dark page), 1.33 (dark card). Value against ground is 4.6 or more; value against track 3.6 or more. **reasoned** At 40% the whole is faint.
- **observed** 12 of 10 draws as 10 of 10, so only the written figure keeps the truth.

**Name, document and markup** (Chromium's tree)

| Markup | Name | Unit and figure |
| --- | --- | --- |
| notebook | "12 of 20 kg in storage 8 kg free" | both, also read as text just before |
| notebook's spans without flex | "…in storage8 kg free" | words run together |
| `meter.md` | "Disk used" | value 72, no unit, **no figure anywhere** |
| card on `dev/meter.html` | "Pantry used, 14 of 20 kilograms" | unit, figure twice |

- **Document.** The example an author copies writes no number, though the text says one is written beside it. It also gives no warning about omitting `low`, `high`, `optimum`.
- **Both pages.** The paragraph "Measuring is not adjusting" is word for word in `meter.md` and `progress.md`. Disk 24, 72, 93 and score 8 of 10 are on both `dev/meter.html` and `dev/progress.html`.

## What surprised me

The fault is what keeps forced colours working in Firefox. The boundary split. At 0 in forced colours the native meter beats ours.

## What I could not settle

- Forced colours in an installed Firefox with a Windows contrast theme. Playwright's emulation may not match it.
- What a screen reader says.
- Whether Safari proper matches WebKit here.
