# An answer refused and corrected

## The answer

The browser alone refuses, focuses the first wrong field, keeps every value and lets the corrected form go. It leaves no words on the page: once its bubble (the popup beside the field) has gone, the person cannot find the reason, at every refusal. A short script closes that for text fields; the segmented control also lacks a refused look.

## What I saw

Observed: [the probe](../../probes/answers-refused-and-corrected.mjs) or [the bubble probe](../../probes/answers-refused-and-corrected-bubble.mjs), Chromium 153, Firefox 155 and WebKit 26.6 under Playwright unless named. [Markup and script](../../probes/answers-refused-and-corrected.html).

**The first refusal**
- observed: Enter and the button behave alike. `invalid` fires on each refused field in page order, focus goes to the first, all of them start matching `:user-invalid` together, and the page's text does not change.
- observed, Chromium: the bubble names only the first field, lasted nine seconds and went at one typed letter. It is not in the DOM. Firefox and WebKit screenshots showed none.
- observed: a script can still read `validationMessage`. Chromium's tree called a refused empty field not invalid, a malformed email invalid.

**Correcting**
- observed: `:user-invalid` waits until a wrong value is left, or submitted; then it follows every keystroke.
- observed: with `setCustomValidity` handled on the second email only, repairing the first leaves the stale message and the form stays blocked. One `input` listener on the form clears it: `form.addEventListener('input', () => again.setCustomValidity(again.value === email.value ? '' : 'The two addresses differ.'))`.
- observed: in [the demo](../../../../dev/demo.html), 25 corrected to 5 keeps `aria-invalid="true"` and the red edge. read: the attribute is typed into the HTML. reasoned: whoever sets it removes it, on that field's `input`, once the value passes. The field has no `max`, so the browser never refused 25.
- observed: `aria-invalid` does not stop submission.

**The app's own message** (Chromium tree only)
- observed: `aria-describedby="room most"` describes hint then error; restoring `room` keeps the hint. A forgotten reference stays described after `aria-invalid` goes.
- observed: `aria-errormessage` added nothing to the description. read: [ARIA](https://www.w3.org/TR/wai-aria-1.2/#aria-errormessage) requires `aria-invalid` with it.

**Kinds of required answer**

| Kind | After refusal (observed) |
| --- | --- |
| Text | Red edge, focus ring |
| Checkbox | Red ring; where the focus ring shows (keyboard, and WebKit by click) it replaces the red |
| Plain radios | Same; the unfocused ones stay red |
| Segmented | No red at all. By click, Chromium shows only the bubble and Firefox changes no pixel; keyboard, and WebKit by click, show the ordinary focus ring. `aria-invalid` changes nothing either |

**Reset**
- observed: restores values, checkedness and `<output>` text, and ends `:user-invalid`. It leaves `aria-invalid`, the custom message and `indeterminate`.
- observed: the `reset` event arrives before values change; a microtask still sees the old ones, a timeout sees the new.

**Sending**
- observed: readonly, empty and checked travel; disabled, unchecked, unnamed, unchosen do not. Only the pressed button travels.
- observed: disabling that button inside `submit` drops its name and value.
- observed: two clicks 400 ms apart against a slow server send two requests.
- observed, control: under `novalidate` nothing is refused, yet `:user-invalid` still matches.

**With the least script**
- observed: each refused field gets a lasting message, described after its hint; it clears on repair, including the cross-field one, and returns on leaving a new wrong value. The hint survives.
- reasoned: the price is some thirty lines, a duplicate of the bubble, and the browser's wording. Untried on radios.

**Rules**
- read: [3.3.1](https://www.w3.org/WAI/WCAG22/Understanding/error-identification.html) requires the item and the error in text, and leaves developers to judge whether native validation is supported by assistive technology.
- read, prior art: [GOV.UK](https://design-system.service.gov.uk/patterns/validation/) turns native validation off.

## What surprised me

- Chromium's accessibility tree holds the bubble as an alert, so "assistive technology gets nothing" would be too strong.
- For focus, retention and blocking, native validation needed no help.

## What I could not settle

- What screen readers announce, `aria-errormessage` included. VoiceOver and NVDA would settle it.
- Whether installed Firefox and Safari show a bubble, and for how long.
- Whether native validation alone meets 3.3.1: a judgement resting on those two tests.
