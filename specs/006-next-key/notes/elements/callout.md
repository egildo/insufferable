# Callout: arrival to departure

## The answer

A callout inserted with its words works with plain HTML, and `callout.md` agrees with the sources about that. The stylesheet works against the page at departure and in waiting: `hidden` does not hide a callout, and an empty `role="alert"` is drawn as a tinted box 26 px high. The first is in the CSS, in two rules: the callout's and the property row's.

## What I saw

Probes: [element-callout.mjs](../../probes/element-callout.mjs) and [element-callout-field.mjs](../../probes/element-callout-field.mjs), in Playwright's Chromium 153, Firefox 155 and WebKit 26.6, alike unless said.

**Put away with `hidden`** (observed). `alert`, `note`, an alert toast and the notice in a property row are all drawn. `p` and `button` vanish.

| Repair, on a copy of the stylesheet | Still drawn when hidden | What else changes |
| --- | --- | --- |
| (a) remove `display: block` | row notice, alert toast | a `span` with the role turns inline; `div`, `p`, `section`, toast and row keep their boxes |
| (b) add `&[hidden]` | row notice | nothing among those cases |

The row notice has its own `display: flex`, which outranks both (observed, cause reasoned). Only a `span` host relies on `display: block`; I found none in the kit's pages or the two tools (read).

Other elements `hidden` does not hide (observed): avatar, avatars, breadcrumb, card, chips, choice, choices, open dialog, disclosure, open drawer, empty, field label, kbd, log, meter, pagination, progress, spinner, properties, segmented, skeleton, status, tag, toast, toasts.

**Three ways to arrive** (observed, 390 px). Before the news:

| Way | Drawn |
| --- | --- |
| inserted whole | nothing |
| empty `role="alert"` waiting, in flow or in a row | 26 px box |
| `hidden`, then shown | the whole callout, 50 px, before its time |
| empty `role="status"` waiting | nothing |

What the sources say (read):

- [ARIA 1.2](https://www.w3.org/TR/wai-aria-1.2/#alert): an alert is an assertive, atomic live region. The user agent *should* fire a system alert when one is created. I found no sentence asking for regions to be there beforehand.
- [The ARIA editor's draft](https://w3c.github.io/aria/#aria-live): authors *should* put an empty, rendered region in early. `alert` is the stated exception, announced when rendered and when changed.
- [The alert pattern](https://www.w3.org/WAI/ARIA/apg/patterns/alert/) (guidance): an alert already there at load is not announced. [Its example](https://www.w3.org/WAI/ARIA/apg/patterns/alert/examples/alert/) fills an empty one that was waiting.

`callout.md` agrees with all three. A page that copies the example's way gets the box.

**A message that stays, under `status`** (observed, 390 and 1200 px, plain flow):

| Form | Drawn | Emptied | Chromium's tree |
| --- | --- | --- | --- |
| `alert` callout | box | 26 px box stays | alert, assertive, atomic |
| `status` around a `note` | same box, same place | nothing | status, polite; note inside |
| `class="danger"` on `status` | plain text, no callout | nothing | status, polite |

All kept their size through two replacements. In a property row the wrapper fails: it is not the sheet's direct-child notice, so it lands in the first columns and squeezes the field from 217 to 26 px at 390, and from 1027 to about 790 at 1200. Empty, it takes no height.

**The exchange** (observed, Chromium). In `dev/properties.html` the field's description is “Changed elsewhere to 131,04 € Take theirs Keep mine”. Pointed at the `<p>`, it is the sentence alone. But the page's script finds the notice through that same attribute, so with only the pointer moved, **Keep mine** does nothing. Once the notice goes, the attribute is removed and the description is empty.

**Reach** (observed). A `span` or `p` with `role="alert"` beside a field is a full-width tinted block with a bar and 13 px padding; the field's line grows from 34 to 84 px.

## What surprised me

Not every real use inserts the callout whole. practical-pig's `welcome.html` waits hidden, fills, shows, and patches the kit: `#said[hidden]{display:none}` (read; its package is 0.5.1).

The wrapper is in use too: tabularius's `presenceBox` puts `aria-live="polite"` around a `role="note"` (read).

practical-pig's `pick.html` puts `<div role="status" class="warn">` in a property row, which the kit draws as no callout, and spans it across the columns itself (read, reasoned).

Not mine: `dev/page.js` line 87 throws when **Keep mine** in `dev/properties.html` has removed its own button (observed).

## What I could not settle

- What a screen reader says for the wrapper, for an alert shown from `hidden`, and for a description with button names: VoiceOver with Safari and NVDA with Firefox would settle it.
- Firefox's and WebKit's computed descriptions: their accessibility inspectors would.
