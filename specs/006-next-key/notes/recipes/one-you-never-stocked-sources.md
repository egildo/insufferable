# What the specifications ask of Enter, Escape and leaving

**The answer.** Little is required: what Enter submits, and `change` on leaving typed text. Clearing on Escape is optional; a departure on leaving passes WCAG only if announced. Safari's composition fix was switched off in June 2026, so test `isComposing || keyCode === 229`.

Probe: [recipe-one-you-never-stocked-sources.mjs](../../probes/recipe-one-you-never-stocked-sources.mjs), Playwright Chromium 153, Firefox 155, WebKit 26.6.

[submission]: https://html.spec.whatwg.org/multipage/form-control-infrastructure.html#implicit-submission
[events]: https://html.spec.whatwg.org/multipage/input.html#common-input-element-events
[apg]: https://www.w3.org/WAI/ARIA/apg/patterns/combobox/#keyboardinteraction
[close]: https://html.spec.whatwg.org/multipage/interaction.html#close-requests
[keys]: https://w3c.github.io/uievents/#events-composition-key-events

## What I saw

**Enter**
- **read**, must where Enter submits at all, which is only "strongly encouraged": [HTML][submission] clicks the form's first submit button. If that button is disabled, nothing is sent. With none, the form is sent only if it has exactly one text-like or number field.
- **observed**, all: it is so, with `change` before `submit`, an order HTML does not require.
- **read**, guidance: the [APG][apg] speaks only of Enter with a suggestion selected. It may place the value or "perform a default action", such as adding a recipient. Nothing on a typed word.

**Leaving**
- **read**, must: typing sends `input`; `change`, "[if any][events]", comes when focus leaves. Script writes send neither.
- **observed**, all: type then Tab gives `input`, `change`. If a script sets the value and dispatches `change` before the Tab, Chromium and Firefox send a second `change`; WebKit does not.
- **reasoned**: the standard does not decide. Nothing says a script's write or `change` settles what the person's typing is owed.
- **read**, must for level A: [3.2.2 On Input](https://www.w3.org/TR/WCAG22/#on-input) forbids a change of context caused by changing a setting "unless the user has been advised" beforehand. [Entering text counts](https://www.w3.org/WAI/WCAG22/Understanding/on-input.html), and a new page is such a change.

**Escape**
- **read**, guidance: in the [APG][apg], clearing is "Optionally", from the field or the listbox.
- **read**, must: on desktop, Escape's keydown is a [close request][close]. If the page cancels it, "nothing further happens": the dialog stays.
- **read**: HTML says nothing about Escape in a search field. [Chromium](https://github.com/chromium/chromium/blob/7c714772cfe68dbc760f0e7123a9b3031cd10ba2/third_party/blink/renderer/core/html/forms/search_input_type.cc#L89) and [WebKit](https://github.com/WebKit/WebKit/blob/9f277fa12b71c2d6b557bf2919a1a6b525b1bf3f/Source/WebCore/html/SearchInputType.cpp#L406) clear it in their own code.

**Composition**
- **read**, must: [keys during composition][keys] have `isComposing` true, including the one that ends it.
- **read**: [WebKit 165004](https://bugs.webkit.org/show_bug.cgi?id=165004): on macOS `compositionend` came before `keydown`, so the confirming Enter said `isComposing` false. It was closed on 16 April 2026 as a duplicate of [311717](https://bugs.webkit.org/show_bug.cgi?id=311717), which turned correct ordering on ([commit](https://github.com/WebKit/WebKit/commit/6031db379af6)). On 15 June it was [turned off again](https://bugs.webkit.org/show_bug.cgi?id=317127) after regressions ([commit](https://github.com/WebKit/WebKit/commit/c30586a25111)).
- **read**: the feature flag is off in the release tags checked, from installed Safari 26.6.2 to 27.3. The [Safari 27 notes](https://developer.apple.com/documentation/safari-release-notes/safari-27-release-notes) still claim an ordering fix. A [report of 16 October](https://bugs.webkit.org/show_bug.cgi?id=324380) on macOS 27 saw `keyCode` 229 with `isComposing` false.
- **read**: established code tests both ([cmdk](https://github.com/pacocoursey/cmdk/blob/dd2250ed608443e8f32bafc5fa2d1d07a3746aa3/cmdk/src/index.tsx#L586), [MDN](https://developer.mozilla.org/en-US/docs/Web/API/Element/keydown_event#keydown_events_with_ime)), or times the key after `compositionend` in Safari ([ProseMirror](https://github.com/ProseMirror/prosemirror-view/blob/ca4c78e9b56f1b164c0b3758b59d8748f11b7534/src/input.ts#L447)).

**Suggestions**
- **read**, must: a [suggestion](https://html.spec.whatwg.org/multipage/form-elements.html#the-datalist-element) is an option that is not disabled and has a non-empty value. `datalist.options` holds every option; in Firefox 155 a disabled one was missing (observed).
- **observed**: Chromium and WebKit keep the disabled one; Firefox drops it, against the standard.
- **read**: [matching](https://html.spec.whatwg.org/multipage/input.html#the-list-attribute) should cover label and value, ignore case and normalise Unicode; ignoring accents is optional. Nothing on announcing.
- **read**: [MDN](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/datalist#accessibility) lists no zoom, no high-contrast styling, and silence in NVDA with Firefox. No test or bug is cited.

**Nothing found, still looking**
- **read**, must: a [listbox](https://w3c.github.io/aria/#listbox) takes only `option` and `group` [children](https://w3c.github.io/aria/#mustContain). [`aria-busy`](https://w3c.github.io/aria/#aria-busy) only lets assistive technology wait; setting it is optional.
- **read**, must for AA: [4.1.3](https://www.w3.org/TR/WCAG22/#status-messages) wants status messages conveyed without focus. Its [explanation](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html) names "Searching..." and "No results returned".
- **reasoned**: with a total of zero, `#announce` empties the status, and "No matches" sits in a presentational line that is no live region. That fails 4.1.3.

**`event.isTrusted`**
- **read**: DOM calls it a [convenience](https://dom.spec.whatwg.org/#dom-event-istrusted) telling browser events from `dispatchEvent()`. No warning either way.
- **reasoned**: it does not mean "typed". HTML sets a chosen native suggestion [as if the user had written it](https://html.spec.whatwg.org/multipage/input.html#the-list-attribute), so without the module a choice looks trusted.

## What surprised me

- Listening to `compositionstart` and `compositionend` alone ([combobox-nav](https://github.com/github/combobox-nav/blob/decfb56ddb4be26a1d8841bcdf989aeb4a3869ae/src/index.ts#L163)) would, **reasoned**, miss Safari's order.
- WCAG allows a departure on leaving, with advice.

## What I could not settle

- What installed Safari (macOS, iOS) reports on the confirming Enter, and whether it also submits the form. Needs a Japanese keyboard and a log of `key`, `keyCode`, `isComposing`, `submit`.
- Why the Safari 27 notes and the shipped default disagree.
- Whether a presentational line of text in a listbox breaks the children rule: ARIA names roles, not bare text.
