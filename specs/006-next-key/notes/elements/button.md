# Button: waiting and unavailable

## The answer

Hiding a busy button's children with `opacity: 0`, not `visibility: hidden`, mends the name. In forced colours (emulated), `color: initial` on the ring's box makes Firefox draw it without naming a system colour, and a missing side lets the eye see it turn. The document must stop advising `aria-disabled` against a second press.

## What I saw

**Observed**, [probe](../../probes/element-button.mjs): Playwright chromium 153.0.8010.12, firefox 155.0, webkit 26.6.

```css
/* opacity */ button[aria-busy='true'] > * { visibility: visible; opacity: 0 }
/* inherit */ button[aria-busy='true'] > * { visibility: visible }
/* filter  */ button[aria-busy='true'] > * { visibility: visible; filter: opacity(0) }
```

| While busy | shipped | opacity, filter | inherit |
| --- | --- | --- | --- |
| bare words; icon button with `aria-label` | name kept | name kept | name kept |
| words in a `span` | **no name** | "Status" | "Status" |
| icon, words in a `span`, `title` | **the title is the name** | "Status" | "Status" |
| words and `<data>` | count dropped from name | "Status 3" | "Status 3" |
| words and `<kbd>`, outlined or solid | key dropped from name | key kept | **the key cap shows** |

In every cell the ring was drawn and the width held, to a tenth. Only the marked content showed.

Chromium's names are from its own tree (CDP); Firefox's and WebKit's are Playwright's computation, not the engine's.

**Forced colours**, each rule alone:

```css
button[aria-busy=true]::after { border-inline-end-width: 0 }   /* no side */
button[aria-busy=true]::after { border-block-start-width: 0 }  /* no top */
button[aria-busy=true]::after { border-style: dashed }
@media (forced-colors: active) { button[aria-busy=true] { border-style: dashed } }
@media (forced-colors: active) { button[aria-busy=true]::after { border-color: GrayText; border-block-start-color: ButtonText } }
button[aria-busy=true]::after { color: initial }
button[aria-busy=true]::after { color: initial; border-inline-end-width: 0 }
@media (forced-colors: active) { button[aria-busy=true] { -webkit-text-fill-color: transparent } }
```

- **Firefox's missing ring:** the 2 px widths are there, but the border colours compute to `rgba(0, 0, 0, 0)`. **Reasoned:** they take the transparency of the inherited clear `color`, since `color: initial` brings the ring back. Outside forced colours that rule changed no pixel in three engines.
- Shapes alone do nothing in Firefox. In Chromium a missing side reads as a C; dashed, as a dotted circle. The shipped ring, one colour all round, cannot be seen to turn.
- A dashed button edge shows in both, but would clash with "unavailable" below.
- Bare words show under the ring in Chromium with every rule, never in Firefox. A `span` hides in both.

**Unavailable and pressed:**

```css
@media (forced-colors: active) { button[aria-disabled=true] { border-style: dashed } button[aria-pressed=true] { text-decoration: underline 3px } }
```

As shipped, neither `aria-disabled` nor `aria-pressed` changes a pixel, except that Firefox's pressed plain button gains a grey ground. `disabled` written in the markup does show. With the shapes, both states show in every variant. The dashed edge may read as a drop target; the underline may read as a current tab.

**Second press.** With `aria-busy` and an early return, three clicks arrive and one is acted on. Adding `aria-disabled="true"` gives the same counts.

**Reset.** `form.reset()` leaves `aria-pressed`, `aria-busy` and `aria-disabled` as they were.

**Buttons without `type`** (read):

- Commands: `button.md` lines 6, 23, 24, 32; `dev/button.html` 15, 32, 33, 39, 40, 49–51, 55–57, 61, 64–66, 86–88, 94–96, 102–104, 110–112, 123, 126, 132, 133, 135, 159, 160, 175–177; `dev/kbd.html` 72, 73.
- Toggles: `dev/button.html` 89, 90, 97, 98, 105, 106, 113, 114, 134, 161, 178.
- Left out: intended submits (143, 152, 153), tabs, and `commandfor` buttons, which (**reasoned**) do not submit.

## What the document should stop saying

- "also `aria-disabled`". Say instead: the app's handler returns early while the button is busy.
- "there they show under the ring": true of Chromium only.
- Until mended, "words in a `span` are hidden" must add that the name is lost.

## What surprised me

- In forced colours Chromium often painted no change when a script set `disabled`, unless my shape rules were present.

## What I could not settle

- A real Windows theme. Firefox's emulation stayed light when asked for dark.
- What a screen reader says for the busy button.
- Hiding bare words in Chromium. No system-colour rule for the words was tried; advising a `span` avoids the need.
