# Pagination

## The answer

No to both, so more than the example changes. In all three engines the current page is unreadable under the pointer (1.09 to 1), including the number just pressed, and the published Previous on page 1 still follows its address. Two token groups mend the first; removing the `href` mends the second.

## What I saw

[element-pagination.mjs](../../probes/element-pagination.mjs) (Chromium 153, Firefox 155, WebKit 26.6) and [element-pagination-forced.mjs](../../probes/element-pagination-forced.mjs) (Chromium, Firefox).

**The current page** (observed; link and button alike):

| Scheme | At rest | Under the pointer | Pressed |
| --- | --- | --- | --- |
| light | 7.89 | 1.09 | 1.32 |
| dark | 8.37 | 1.26 | 1.68 |

- Press 3, let the page move `aria-current`, keep the pointer still: 1.09. Pointer elsewhere: 7.89 (observed). The selected pill tab holds, at 7.44.
- **The mend** (observed): `ins.pagination.item.current.hover` and `current.active`, each a `backgroundColor` of `{ins.color.accent}`. Every reading is then the resting one. Tried on a stylesheet built from a copy of the tokens, where `rules.test.ts` and `tokens.test.ts` pass. Other pages, the focus ring and disabled items do not change.
- `current.hover` alone is not enough: Space held on a current button stays at 1.32 in Chromium and WebKit (observed).
- A new state needs a `$description` and aliases for keys the element has at rest (read: [rules.test.ts](../../../../test/rules.test.ts), rules 1, 3, 6, 9).
- In the drawing, the members that are both Current and Hover or Active take the accent (reasoned from [From the tokens](https://codeberg.org/Toghen/figma/src/branch/main/component-files.md#from-the-tokens); the sync was not run).

**An item that leads nowhere** (observed, Previous and Next, all three engines):

| Form | Click, Enter, Space | Tab | Row, px | Pixels, rest and hover |
| --- | --- | --- | --- | --- |
| published link | click and Enter follow | stops | 118 | |
| `a role="link"`, no `href` | no address followed | skips | 118 | identical |
| `button disabled` | nothing | skips | 112 | differ |
| `button aria-disabled` | all three run its click | stops | 112 | differ |

A script's click listener still runs on the link without `href`. ARIA in HTML says `aria-disabled` on an `a` with `href` is [not recommended](https://www.w3.org/TR/html-aria/#el-a) and shows [this form](https://www.w3.org/TR/html-aria/#example-communicate-a-disabled-link-with-aria) (read).

**Forced colours, emulated.** Today the marked item and its neighbour paint the same pixels, for page, strip tab and pill (observed, with the planned ring rule). Changed pixels at double size, light, Chromium / Firefox, marked against rest, then against a focused neighbour:

| Mark | Page | Strip tab | Pill tab |
| --- | --- | --- | --- |
| underline 3px | 216/216, 1852/1851 | 324/312, 1316/1808 | 324/312, 1567/1639 |
| inset outline 2px | 1328/1316, 2964/2951 | 1376/1368, 2368/2864 | 1133/1336, 2328/2429 |
| border 2px | 1423/1424, 3059/3059 | 1456/1960, 1456/432 | 1309/1469, 1100/0 |
| dot under each character | 572/28, 2208/1663 | 56/587, 1048/2147 | 56/593, 1306/1896 |

- Underline: seen on all three, both schemes; not a box like the ring; stays under focus (observed).
- Inset outline: seen on all three, but it looks like a second ring (seen in a picture), and an item has only one outline, so focus replaces it (reasoned).
- Border: the items grow 4px wide. A focused pill neighbour is pixel-identical to the marked pill in Firefox (observed).
- Dot: nearly lost on the page in Firefox and on tabs in Chromium (observed).
- With the ring as shipped, every item already draws an outline at rest, so no outline or border mark can be judged without that rule (observed).

**Right to left** (observed, pictures, three engines): Previous sits at the right. As published it shows `<` there and Next shows `>` at the left, both pointing inward. Swapped, both point outward, the way of travel.

## What surprised me

- **Button arrows are clipped** (observed). The link item is 37px wide with a 21px icon; the button is 34px with the icon squeezed to 18px. The kit's `button[aria-label]:has(> insufferable-icon)` sets a 34px width, and pagination keeps 8px padding inside it. "Both are drawn alike" in `pagination.md` is false for arrows, and `dev/pagination.html` shows it.
- **Current and disabled together** (observed): today it loses the accent altogether. With the mend, the pointer brings the accent back under grey text, about 3 to 1. An app disabling the whole row while loading would make this pair.
- Strip tabs in forced colours show a line under **every** tab: the clear border is painted. A bar there cannot mark selection (observed).

## What I could not settle

- No real contrast theme, screen reader or finger. Emulation only.
- Whether that pair deserves its own tokens.
