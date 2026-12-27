# Field, as drawn: narrow boxes and forced colours

## The answer

A select with a long season widens a 320 px page in Firefox and WebKit, and `min-inline-size: 0; max-inline-size: 100%` on the field stops it. In forced colours a refused field is confused with the focused one even with the shared ring rule; a thicker edge in place of its outline tells them apart.

## What I saw

[Probe](../../probes/element-field-drawn.mjs), Playwright Chromium 153, Firefox 155, WebKit 26.6. **Observed** unless marked.

| Field, label around it | Width in px: Chromium, Firefox, WebKit | Passes, as shipped | With both declarations |
| --- | --- | --- | --- |
| text, `number` | 197, 224, 224 | 180 box | fits |
| `textarea` | 207, 224, 206 | 180 box | fits |
| `file` | 252, 233, 238 | 180; Chromium also 240 | fits |
| `select`, long option | fits, 562, 568 | 320, 240, 180 in Firefox and WebKit | fits |
| `date`; `size="8"` | 117–162; 98–116 | never | unchanged |
| control, fixed at 400 | 400 | always | still passes |

Right to left, the select passes the left edge, out of reach of scrolling. Naming by `for` changes nothing.

The kit's own page is already wrong. In its `.narrow` box (199 px) the text input passes by 25 px in Firefox and WebKit, and the textarea passes in all three (8, 25, 7).

**Least that works:**

```css
/* field.css: its field selector, plus input[type=file] */
min-inline-size: 0;
max-inline-size: 100%;
```

- `max-inline-size` alone, or listbox.css's pair, fails in a wrapping label: its grid column grows with the field.
- Shrinking the column (`minmax(0, 1fr)`) works, but also cuts an app's own 400 px to 240.
- Both together change nothing for ordinary or app-sized fields in a wrapping label, `fieldset.properties` rows, or an input beside a button at 320.
- In flex rows they act. At 180 the input shrinks to 102 and the page stops scrolling. Two labelled fields at 320, one a long select, share the row differently (Chromium 115 and 197 become 231 and 81).
- Listbox: no change in Chromium or Firefox. In WebKit it goes from 563 to the box. Firefox's still passes by 26 px, as shipped.

**States in forced colours** (emulated; pictures judged, pixels counted):

| Refused told apart? | from sound | from focused |
| --- | --- | --- |
| As shipped | no | colour only (Chromium); no (Firefox) |
| With the ring rule | yes | the same |
| Ring rule and thick edge | yes | yes |

With the ring rule alone, three refused fields all wear the focus ring. Focus on one changes no pixel in Firefox; in Chromium only black turns dark blue.

```css
@media (forced-colors: active) {
  /* the field selector */:is(:user-invalid, [aria-invalid=true]) {
    border-width: 3px; /* padding less 3px on both axes */
    &:not(:focus-visible) { outline-style: none; }
  }
}
```

No field changes size. 3 px reads at once; 2 px and a dashed edge are faint in Firefox. Keeping the outline with a thick edge still loses the focus in Firefox. **Reasoned:** in the sheet, `calc(3 * …field.borderWidth)` needs no new token.

**One glance each**

- Labels around `file`, `color` and `range` stack without harm; a hidden input before a checkbox does not stack it.
- Disabled and invalid: the disabled edge wins, rightly, as it cannot be corrected.
- `readonly` is drawn exactly as editable, in all three engines.

## What surprised me

- In forced colours `aria-disabled` looks like a working field, and in Chromium `disabled` does too. The cure needs a system colour, outside this brief.
- With this rule, the ring rule's exception for refused fields no longer serves fields.
- The thick edge also lands on a disabled field marked `aria-invalid`. **Reasoned:** `:not(:disabled)` would spare it; not tried.

## What I could not settle

- What a real Windows contrast theme paints. Only emulation; WebKit's changes no colour.
- Installed browsers and phone controls.
- The kit's page with the rule, and dark forced colours.
