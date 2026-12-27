# Properties: which rows it cannot lay out

## The answer

Confirmed: practical-pig writes its unit as a `small` child of the row, so the recipe's rule throws it onto a second line. A source written as a `p`, with `div.property > p { grid-column: 3 / -1; margin: 0 }`, moves no unit. Also worth having: the name's column in an unmarked row and a ceiling on the name. In forced colours the mark cannot be read at all.

## What I saw

**observed** unless marked, [the probe](../../probes/element-properties.mjs) in Playwright's Chromium 153, Firefox 155 and WebKit 26.6, at 280, 320 and 480 px, both directions (they agree).

Practical-pig (read in `app/pick.html`) has **no mark and no reset in any row**. "Real" below is its rows, run with its patches.

| Row | No rule | `> small` (recipe) | `> button ~ small` | `> small:last-child` | `> p` |
| --- | --- | --- | --- | --- | --- |
| Real: value, unit | holds | **unit falls** | holds | **unit falls** | holds |
| Real: value, unit, "shared by" | "shared" beside | **unit falls** | beside | "shared" below, unit stays | beside |
| Real: value, "shared by" | beside | below | beside | below | beside |
| Real: output, unit | holds | **unit falls** | holds | **unit falls** | holds |
| Real: waiting notice | holds | **unit falls** | holds | holds | holds |
| Recipe: select, reset, source | squeezed | holds | holds | holds | holds |
| Made up: unit, reset, source | value 26 px | holds | holds | holds | holds |
| Made up: the same, then a notice | value 26 px | holds | holds | **value 26 px** | holds |
| Made up: source, no reset | beside | holds | **beside** | holds | holds |

"Falls" and "below" mean a second line under the value. `> p` moves practical-pig's "shared by" under only if the app writes it as a `p` (reasoned).

- **Marked rows line up** (made up, or from `dev/properties.html`), whatever the value, with or without unit, reset or notice. Nothing overflows.
- **Value widths differ.** With a unit 38, 78, 238 px; input or select without 104, 144, 304. A textarea, `output`, text or reset-less input does not span the unit's column; a colour stays 50.
- **A unit added and removed by script** returns the row exactly.
- **Unmarked rows as shipped** put the name in the mark's column. `> label:first-child { grid-column: 2 }` cures it; with no marks at all it indents names by the 8 px gap, and at 480 widens values from 197 to 346.
- **The kit spans `note` and `alert`, not `status`**, which practical-pig uses.

**The long name** (`text-decoration-thickness`, and a one-word name), with short names as control:

| Tried | 280 | 320 | 480 | Short names |
| --- | --- | --- | --- | --- |
| As shipped | 26; one word overflows 88 | 26; overflows 48 | 92 to 129 | |
| Column `fit-content(40%)` and wrapping | 26 | 29 to 42 | 125 to 138 | **move at 280** |
| Also value `minmax(6ch, 1fr)` | 55 | 55 | 125 to 138 | **move at 280 and 320** |
| `label { max-inline-size: 16ch; overflow-wrap: break-word }` | 26 | 26 to 39 | 186 to 199 | unmoved everywhere |

**The reset under the focus,** pressed by Enter:

| Way | Focus | Next Tab | Consequence |
| --- | --- | --- | --- |
| `disabled` | `body` | what follows the reset | The place is lost, though Tab resumes well |
| Focus the value, then `disabled` | the value | the same | She sees what came back. On touch a keyboard may open (reasoned) |
| `aria-disabled`, handler refuses | the reset | the same | Stays put and looks disabled. Every handler and command listener must refuse (reasoned) |

**Take theirs** with `aria-describedby="source conflict"`: nothing happens. Smallest correction: find the notice by `event.source.closest('[role=alert]')`, and remove only its id from the attribute.

For phase 1's focus the notice must stay until a press: it becomes `role="note"`, `tabindex="-1"`, reads "Replaced: 130,72 €.", offers "Put 130,72 € back" and "Close" (which sends the focus to the field), and takes the focus. The app keeps the replaced words. Tried up to the focus, not the two buttons.

**Forced colours** (emulated, Chromium and Firefox, light and dark): a ticked mark is **pixel for pixel** a clear one. All that shows is a plain ring, apparently the outline meant to be transparent. A plain checkbox differs. Adding `@media (forced-colors: active) { … { appearance: auto; background-image: none } }` gives the platform's box, ticked and clear distinct. The permanent ring remains, on the plain checkbox too, so focus is weak: the kit-wide ring repair.

## What surprised me

- By the brief's own test the element is wrong: in forced colours, declared cannot be told from undeclared.
- `button ~ small` fails the app that saves at every change, which the recipe tells to leave the reset out.
- `dev/page.js` (`named()`) throws once the notice is detached. Not my file.

## What I could not settle

- At 280 px a value beside a unit is 26 to 38 px; no rule tried fixes it without moving short names.
- Why the gradient is not painted; a real Windows theme; screen readers; an installed Safari.
