# Refused and corrected: the sources

## The answer

A lasting reason is a strong recommendation. WCAG states no duty of persistence for errors. It becomes a duty where native validation is not accessibility supported for your readers, or where its generic message fails to suggest a known correction. The map is incomplete: the [Understanding text](https://www.w3.org/WAI/WCAG22/Understanding/error-identification.html#user-agent-native-html-form-validation) says most combinations announce the message and that this "meets the requirements" before listing drawbacks.

## What I saw

"U" is Understanding text (advice). Read, unless marked.

| Step | What the source says | Strength |
| --- | --- | --- |
| Identify | [3.3.1](https://www.w3.org/TR/WCAG22/#error-identification): item identified, error "described to the user in text". No duration. | must |
| Native bubble | [U](https://www.w3.org/WAI/WCAG22/Understanding/error-identification.html#user-agent-native-html-form-validation): may vanish, ignores zoom, generic, one at a time. Developers judge accessibility support ([5.2.4](https://www.w3.org/TR/WCAG22/#cc4)). | advice on a must |
| Suggest | [3.3.3](https://www.w3.org/TR/WCAG22/#error-suggestion): give known suggestions. The browser [may provide them](https://www.w3.org/WAI/WCAG22/Understanding/error-suggestion.html). | must (AA) |
| Status | [4.1.3](https://www.w3.org/TR/WCAG22/#status-messages) covers errors added without a change of context; [U](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html) exemplifies a field message. | must, if you write one |
| `invalid` cancelled | [HTML](https://html.spec.whatwg.org/multipage/form-control-infrastructure.html#interactively-validate-the-constraints): browsers *may* focus an uncancelled field. With none, submission still fails. **Observed**: focus stays on the button in [three engines](../../probes/recipe-refused-and-corrected-cancel.mjs) (Chromium 153, Firefox 155, WebKit 26.6). | may |
| `:user-invalid` | [User validity](https://html.spec.whatwg.org/multipage/form-control-infrastructure.html#form-submission-algorithm) is set by a submission attempt or a committed change; [reset](https://html.spec.whatwg.org/multipage/input.html#the-input-element:concept-form-reset-control) clears it. | must |
| Radio group | If any is required and none checked, [every button](https://html.spec.whatwg.org/multipage/input.html#radio-button-state-(type=radio)) suffers. | normative |
| Never validated | Disabled; [`readonly`](https://html.spec.whatwg.org/multipage/input.html#the-readonly-attribute) input or textarea; `type=hidden`; `reset` and plain buttons. The `hidden` *attribute* does not bar. | normative |
| Wording | [`validationMessage`](https://html.spec.whatwg.org/multipage/form-control-infrastructure.html#dom-cva-validationmessage) is "suitably localized". No wording; no language named. | must |
| `title` with `pattern` | [Should describe the pattern](https://html.spec.whatwg.org/multipage/input.html#the-pattern-attribute); if used, must. Browsers may show it. | should, must, may |
| `aria-invalid` on radio | [Deprecated on `radio`](https://www.w3.org/TR/wai-aria-1.2/#radio), supported on `radiogroup`; same in the [1.3 draft](https://w3c.github.io/aria/#radio). Deprecated means [allowed, not recommended](https://www.w3.org/TR/wai-aria-1.2/#deprecated). | should not; not forbidden |
| `fieldset` | [`role=radiogroup` allowed](https://www.w3.org/TR/html-aria/#el-fieldset). | may |
| Beside `required` | [`aria-required="true"`: should not](https://www.w3.org/TR/html-aria/#docconformance-attr). I found no such rule for `aria-invalid`. | should not |
| `aria-errormessage` | [Needs `aria-invalid`](https://www.w3.org/TR/wai-aria-1.2/#aria-errormessage); content not hidden while pertinent. No preference over `aria-describedby` found. | must |
| Native invalid | [HTML-AAM](https://www.w3.org/TR/html-aam-1.0/#att-required): never expose invalid before interaction; should afterwards. | must not, should |

The [Authoring Practices](https://www.w3.org/WAI/ARIA/apg/patterns/) have **no pattern** for forms or validation. Confirmed.

### Tests by others

- [a11ysupport, `aria-errormessage`](https://a11ysupport.io/tech/aria/aria-errormessage_attribute), tested. 2025 results: NVDA 2024.4.2 (Chrome 137, Firefox 138), TalkBack 16.2 and iOS 18.5 pass; macOS VoiceOver 15.7.3 fails. 2023: JAWS passes Chrome and Edge, fails Firefox; Narrator fails.
- [Roselli 2023](https://adrianroselli.com/2023/04/exposing-field-errors.html), tested with 2023 versions: without a live region, `aria-describedby` was read on return to the field everywhere; `aria-errormessage` only on iPadOS and, partly, JAWS. Newer NVDA and TalkBack pass above; both stand.
- [Roselli on native validation](https://adrianroselli.com/2019/02/avoid-default-field-validation.html), tested 2019 (NVDA 2018.3.2, JAWS 2018, Narrator); he concludes it typically fails. 2022: Chrome 100 removed the bubble after five seconds; Firefox and Safari kept it; none zoomed it. A May 2026 comment by another tester: Chrome 147 keeps it until blur. Our Chromium 153 under Playwright lost it within nine seconds. Unsettled.
- [VoiceOver, Safari, macOS 27](https://dev.to/petrilahdelma/i-ran-voiceover-on-50-components-empty-required-fields-were-announced-as-invalid-5dg6), tested 2026: announces "invalid data" from native state, even while typing.

### Where the words stand

- [GOV.UK](https://design-system.service.gov.uk/components/error-message/): after question and hint, above the input. I found no stated reason for the position, and no research on it. Native validation is [off](https://design-system.service.gov.uk/patterns/validation/#turn-off-html5-validation): its look cannot match, and their own components are known accessible.
- [Summary](https://design-system.service.gov.uk/components/error-summary/): at the top, even for one error.
- [Marking](https://design-system.service.gov.uk/patterns/question-pages/): write "(optional)"; no asterisks.
- Against below: [Roselli 2017](https://adrianroselli.com/2017/01/avoid-messages-under-fields.html), screenshots: autocomplete and on-screen keyboards cover it.
- Below: [Carbon](https://carbondesignsystem.com/components/form/usage/), where the error *replaces* the helper text. No reason given.

## What surprised me

- The radio `aria-invalid` in `choice.md` and `dev/choice.html` is deprecated, though not an error.
- The case against below the field rests on keyboards and autocomplete. I found nothing on magnification.

## What I could not settle

- What current NVDA and VoiceOver say for the bubble itself, and whether it can be reached again. A session with both, in installed browsers, would settle it.
- How long installed Chrome keeps the bubble.
- Whether a message written while focus moves to its field counts as a status message.
