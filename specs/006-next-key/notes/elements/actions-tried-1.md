# Actions, tried: link and button

## The answer

The link plan works as written, in all three engines. The button plan repairs its five cases, with one hole: in Firefox, in forced colours, a toggle that is on and busy still looks like one that is off. The `GrayText` rule for an unavailable button marks a plain button but not a menu item, a tab or a pagination link, nor in Chromium a pagination button.

## What I saw

**Observed** in Playwright's chromium 153, firefox 155 and webkit 26.6; forced colours emulated, not in WebKit. Each probe [builds its own patched copy](../../probes/tried-actions-lib.mjs) of `cda1976`; the 108 tests pass.

| What | Result | Probe |
| --- | --- | --- |
| Link, the case | Reproduced, forced colours too. Patched as written; `false` and empty stay plain | [link](../../probes/tried-actions-link.mjs) |
| Link, neighbours | Breadcrumb and pagination unchanged, pixels too. The control (rule with weight) does change pagination | the same |
| Busy name | Fault reproduced; kept when patched: `span`, count, key, tag | [button](../../probes/tried-actions-button.mjs) |
| Busy, control | Outside forced colours, 18 busy buttons have the same pixels as shipped, light and dark | the same |
| Busy ring | As shipped, not seen to turn (Chromium) or not drawn (Firefox). Patched, seen to turn in both, four kinds | the same |
| Toggle that is on | Patched, all nine told apart at rest and disabled; widths unchanged | the same |
| Toggle that is on **and busy** | **Fails in Firefox**: 6 of 9 (outlined and solid) look off | the same |
| Close | 23 px as shipped beside a long title, 34 patched, dialog and drawer, 390 and 1280. Chips' remove, matched by the same selector, stays 21 px | the same |
| Shadow root | Firefox draws the button once patched; tab and menu item stay undrawn in all three | the same |
| `dev/shadow.html` | Firefox: 14 passed and 3 failed as shipped, 16 and 1 patched; the one left is the tooltip's. Chromium 17 and 0 both times | [shadow page](../../probes/tried-actions-shadow-page.mjs) |
| Every `dev/` page | Chromium and WebKit: no difference the patch does not intend, with buttons at rest, pressed, unavailable, busy and hovered. Firefox: only in `shadow.html` and `studio.html` | [neighbours](../../probes/tried-actions-neighbours.mjs) |
| Long label | The two declarations wrap it | the same |

**The hole.** The second edge is `currentColor`, which is clear on a busy button, as the ring was. This repair makes all nine differ:

```css
/* in the forced-colors block */
&[aria-pressed='true'][aria-busy='true']::before { color: initial; }
```

Keep it to busy, or it would override an unavailable button's grey (**reasoned**).

**Unavailable, the unrun rule** ([probe](../../probes/tried-actions-unavailable.mjs)). Without it `aria-disabled` changes no pixel. With it every plain `button` variant changes, also when a script sets it. `rules.test.ts` then fails, as the plan says. Not reached:

- menu items and tabs, which the button's selector leaves out;
- pagination links, which are not buttons;
- pagination buttons in Chromium (Firefox changes). **Reasoned:** the pagination's own unavailable colour outweighs ours, and forced colours then replace it.

## What surprised me

- The plan's "only the two Close buttons" move holds for the pages it lists. [Its probe](../../probes/element-actions-lead.mjs) omits `shadow.html` and `studio.html`, where Firefox now draws every button.
- `button.patch` leaves `dev/shadow.html` saying "the button rules are scoped from the host" and "the scope's limit holds". Add that file to the edit order.
- A long title of one unbroken word pushes Close 171 px out of the dialog in Chromium and Firefox, before and after. Not this plan's, but nobody's yet.
- An untracked folder `undefined/` of button screenshots stands at the kit's root, dated 07:18 today. Not mine; I left it.

## What I had to guess

- Which nine toggles: outlined, solid and plain, each as words, icon, and icon with words. As shipped I count 9 of 9 alike in Chromium, the plan 7; Firefox's 6 agrees.
- Where the `GrayText` rule goes: first in the forced-colours block, which exists only after `button.patch`.

## What I could not settle

A real Windows contrast theme, a screen reader on a busy button, installed Firefox. WebKit has no forced colours here.
