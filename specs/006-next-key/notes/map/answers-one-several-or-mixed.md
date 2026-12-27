# One, several or mixed

## The answer

Four facts move a sentence: compare the answers or reach a known word; one or several; now or when sent; and whether "leave as they are" must itself be sent. Nothing native holds a mixed checkbox answer, a pending switch, or an old answer across a rewritten list. `select multiple` protects a choice like checkboxes only in Chromium's customizable list.

| Sentence | Near miss | Deciding fact |
| --- | --- | --- |
| "Bake it or stew it": radios, or `segmented` | "Which of thirty varieties": `select` | Compare the answers, or reach a known word (reasoned) |
| "Which toppings": checkboxes | "Remind me": `role=switch` | Sent with the form, or now (reasoned) |
| "All of these": a select-all box | "These five disagree": a third radio or option | Whether "leave them" is an answer to send (observed) |
| "Season" | A fixed second question | Whether an old answer can stop being offered (observed) |

## What I saw

Probes: [one, several, mixed](../../probes/answers-one-several-or-mixed.mjs) and [switch, dependency, names](../../probes/answers-one-several-or-mixed-later.mjs). Playwright, macOS 26.6.2: Chromium 153, Firefox 155, WebKit 26.6.

- observed: `base-select` support is confirmed: Chromium and WebKit yes, Firefox no. In Chromium the list (`size`, `multiple`) changes behaviour: options take focus. WebKit computes it there too but behaves as without.
- observed, all three: a closed select keeps its value and sends no `change` on the first ArrowDown, which opens it. Typing sends `change` at each step. The 24th of 30 took four letters.
- observed: radios ignore typing; each arrow chooses and sends `change`; the 24th took 23 presses. By arrows the select needs 25: open, 23, Enter (reasoned from reaching the 23rd).
- observed, native list (Firefox, WebKit, Chromium without the kit's CSS), with three of six chosen: one ArrowDown, one typed letter or one plain click leaves a single choice; Meta+A takes all six.
- observed, Chromium with the kit's CSS: arrows, typing and Meta+A change nothing; a click toggles one option. Arrows with Space chose three non-adjacent ones.
- observed: checkboxes kept all three through arrows, typing and Meta+A.
- observed: keyboard choice of non-adjacent options in the native list worked in Firefox (Meta or Control with arrows), not found in WebKit.
- observed: a select-all in four lines of script. Mixed sends only the checked children, even if the parent has a `name`. One press checks all, the next none; the old mix never returns. Reset restores the children but not the parent's mixed state.
- read: APG's [mixed-state example](https://www.w3.org/WAI/ARIA/apg/patterns/checkbox/examples/checkbox-mixed/) cycles three ways and remembers the last mix.
- observed: an untouched indeterminate box and an unchecked one give the same empty FormData. Indeterminate over `checked=true` sends `on`. Space clears mixed.
- observed: a select or three radios with "Leave as they are" kept three answers apart, and allowed return.
- observed: a refused switch. Until the refusal it is checked and FormData holds `remind=on`; nothing says pending. Then script reverts it with no live region. A checkbox awaiting Save reads identically.
- observed: a checked switch without `value` sends `on`.
- observed: rewriting the variety dropdown replaces the chosen Vranja with Ida, even when Vranja is still offered. A `size=3` select loses the answer and, being `required`, goes invalid. Reset returns Autumn but keeps Winter's varieties.
- observed: after Back, static options came back as chosen. With script-filled options Chromium showed season Winter over Autumn's varieties; Firefox and WebKit showed Winter's list with the choice lost.
- observed: `hidden` alone submits and, if required and empty, blocks. A disabled fieldset does neither.
- observed: a `choices` row is named "By name #a p 4" (all three). Naming it by the title and describing it by the rest gives Chromium name "By name", description "#a p 4"; clicks still choose.

## What surprised me

[listbox.md](../../../../src/components/listbox.md) says the arrows move the choice; in Chromium with the kit's stylesheet they move only focus.

## What I could not settle

- unknown: installed browsers; Windows and Linux, where arrows may change a closed select.
- unknown: what VoiceOver or NVDA says when the switch reverts.
- unknown: clicks on WebKit's native list, and Enter in native popups; Playwright could not drive them.
