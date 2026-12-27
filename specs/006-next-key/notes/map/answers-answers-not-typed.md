# Answers nobody has to type

## The answer

Plain HTML does nearly all. Gaps: the kit draws read-only like editable, leaves file, colour and autofill undrawn, and its combobox replaces the author's `autocomplete` with `off`.

Probes (Chromium 153, Firefox 155, WebKit 26.6): [copy and reveal](../../probes/answers-answers-not-typed-copy.mjs), [file, autofill, catalogue](../../probes/answers-answers-not-typed-rest.mjs), [read-only paint](../../probes/answers-answers-not-typed-check.mjs).

## What I saw

**Read-only and copyable**

- observed: `readonly` is a Tab stop, selectable, submitted; empty and `required`, it does not block. The tree snapshot shows a plain textbox.
- observed: `disabled` is no Tab stop and is not submitted. Chromium alone refuses pointer selection.
- observed: `output` (role status), `code` and `data` are neither; a triple click selects them.
- observed: read-only and editable paint identically, except that WebKit with the kit paints read-only about 2 px narrower.
- read: [`readonly`](https://html.spec.whatwg.org/multipage/input.html#the-readonly-attribute) bars validation. The kit never mentions it (grep).
- reasoned: what separates the two cases is whether the value belongs to the form. "Cannot change now" is still a field (`readonly` to send it, `disabled` not to). "Something to copy" is text. `output` is for a calculated result and announces changes.

**Password reveal**

- observed: value and selection survive a type switch by script, key or button (WebKit's click leaves focus on the body).
- observed: in Chromium only, if the button cancels `mousedown` to keep focus in the field, the switch sends the caret to the start. Restoring the selection works only a frame later.
- read: with `aria-pressed` the [name must not change](https://www.w3.org/WAI/ARIA/apg/patterns/button/); a changing "Show/Hide" name goes without it.
- read: I found no HTML rule about returning to `type=password` before submitting. [GOV.UK](https://design-system.service.gov.uk/components/password-input/), prior art, says it should.
- read: [3.3.8](https://www.w3.org/WAI/WCAG22/Understanding/accessible-authentication-minimum.html): do not block paste or managers.

**File**

- observed: the kit's label stacks it (`grid`; inline without the kit). Its font, button and focus ring stay the browser's, unlike neighbouring fields.
- observed: Enter and Space open the chooser. WebKit's Tab skips it, kit or not. The tree shows a button named by the label, without file names.
- observed: a second choice replaces the first, reset empties, `required` works.
- observed: a 200 px column overflows (up to 498 px in Firefox with a long name), with or without the kit.
- read: browsers [should allow dropping](https://html.spec.whatwg.org/multipage/input.html#file-upload-state-(type=file)); `accept` is a hint. Not tested by hand.
- reasoned: no native control removes one file; choose again.

**Autofill**

- unknown: Playwright cannot perform a real autofill.
- read: a small tool meets `name`, `email`, `new-password`, `current-password`, `one-time-code`, `street-address` ([list](https://html.spec.whatwg.org/multipage/form-control-infrastructure.html#autofill)). Browsers can [force background and text colour](https://developer.mozilla.org/en-US/docs/Web/CSS/:autofill); Firefox support for `:autofill` is partial.
- reasoned: the kit has no `:autofill` rule; its invalid edge and focus outline should survive a fill.
- observed: [`combobox.ts`](../../../../src/components/combobox.ts) turns `autocomplete="street-address"` into `off`. Its page says so, not that yours is lost.
- reasoned: an about-the-person field in a combobox then loses its purpose ([1.3.5](https://www.w3.org/WAI/WCAG22/Understanding/identify-input-purpose.html)).
- read: autofill does not satisfy [3.3.7](https://www.w3.org/WAI/WCAG22/Understanding/redundant-entry.html); the page must offer the earlier answer.

## The catalogue

All observed unless marked.

| Job | Native answer | Kit draws it |
|---|---|---|
| Email, telephone, web address | `type=email`, `tel`, `url` | yes |
| One-time code | text, `autocomplete=one-time-code`, `inputmode=numeric` | yes |
| Colour | `type=color` | no; the label stacks it |
| Hidden value | `type=hidden` | nothing to draw |
| Growing text | `textarea`, `field-sizing: content` ([read](https://github.com/mdn/browser-compat-data): Firefox 152, Safari 26.2) | grows; the width shrinks to the content too, so set one |
| Longest | `maxlength` | typing stops and a paste is cut, with no message |
| Shortest | `minlength` | the browser's message at validation |
| Phone keyboard | `inputmode`, `enterkeyhint` | attributes accepted; keyboard unknown |

## What surprised me

A cut password passes as valid.

## What I could not settle

- A person in real Chrome, Safari and Firefox with a saved address and password: what the fill looks like, light and dark, focused and invalid; whether managers still offer to save after a reveal.
- On a phone: the keyboards, and the one-time-code suggestion.
- With a screen reader: whether read-only and chosen file names are spoken.
- By hand: dropping a file on the input.
