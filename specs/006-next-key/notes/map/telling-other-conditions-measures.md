# Measures

Probe: [telling-other-conditions.mjs](../../probes/telling-other-conditions.mjs). Set `SHOTS` to keep the pictures. All **observed**.

## Forced colours

Changed pixels between a state and its absence, at double size. 0 means the same picture. Ordinary colours, the control: every case changes. A state shown by background colour alone, the known break: 0 in both.

| Case | Chromium | Firefox |
| --- | --- | --- |
| selected tab | 0 | 0 |
| selected pill tab | 0 | 3040 |
| pressed toggle, pressed solid toggle | 0 | 0 |
| pressed plain toggle | 0 | 6018 |
| chosen segment | 8, not visible | 0 |
| switch on or off | 0 | 0 |
| chosen day | 94, not visible | 3508, faint fill |
| today | 0 | 0 |
| current page, invalid field, `aria-disabled`, combobox option | 0 | 0 |
| status `ok` against `off`, `new` | 0 | 0 |
| callout note, warn, danger | 0 | 0 |
| slider 20 against 80, progress 20 against 80 | 0 | changes |
| meter good against bad | 0 | changes |
| focus: button, link, field, slider, tab | colour only | 0 |
| focus: tree row | 0 | 0 |

## Under 24 by 24, touch, 390 wide

| Target | Size | Density | Spacing or inline exception |
| --- | --- | --- | --- |
| sort button | 36 by 16 | both | spacing; "Kg" fails |
| table and fieldset checkbox | 16 by 16 | both | spacing |
| chip remove | 22 by 22 (21 in Firefox) | both | spacing |
| link in a table cell, in running text | 15 to 19 high | both | spacing, inline |
| checkbox, radio, switch label, stacked | 20 high | compact | some fail |
| breadcrumb link | 20 high | compact | spacing |
| splitter, at 1024 wide | 13 by 567 | default | not judged |
| tree node's opening zone | 24 wide | default | not under |

The dev pages' own header and navigation links are also under 24px high; they are not the kit's. The control, two adjacent 16px buttons, is listed and not spared.

## Zoom

| Condition | Result |
| --- | --- |
| 640 wide (200%) | nothing new against 1280; dialogs keep 13px or more for content |
| root font 32px | nothing new |
| 320 wide (400%) | sideways page on the count, popover and type pages, and the list box page in Firefox and WebKit |
| 320 by 256, dialog content left | 2px (`ask`), 13px (`state-alert`), 44px (`parts`), none (`long`) |
| text spacing | icon glyphs 32px of content in 21px; at 320, button, count, breadcrumb, table and popover pages scroll sideways |

The popover page's sideways scroll is its running code, already in `decisions.md`.

## Less motion

| Page | Allowed | Reduced |
| --- | --- | --- |
| progress | sweep 1, spin 2 | sweep 1 |
| skeleton | pulse 3 | none |
| toast | 2 transitions | none |
| drawer | 2 transitions | none |

## Another's page

| Engine | `dev/shadow.html` | With `?fallback` |
| --- | --- | --- |
| Chromium | 17 pass | not run |
| Firefox | 3 fail: two button rules, tooltip (no `interestfor`) | the two button fails remain |
| WebKit | import refused; fetched: tooltip and icon face count fail | icon face count only |
