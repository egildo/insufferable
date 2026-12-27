# Is this written here, and may I change it: what the specifications say

## The answer

The platform firmly separates `readonly` (held, sent) from `disabled` (not sent), and empty from absent (`alt`, `lang`). Outside CSS it has no way to say where a value comes from, and it has no empty colour. "Empty means absent" is true of one CSS script method, not of CSS.

## What I saw

All lines *read* unless marked.

| Control | [`readonly`](https://html.spec.whatwg.org/multipage/input.html#input-type-attr-summary) | `disabled` | `aria-readonly` |
| --- | --- | --- | --- |
| text-like, number, date and time, `textarea` | holds | applies | redundant beside `readonly` |
| `select` | none | applies | allowed by role (combobox, listbox) |
| checkbox | does not apply | applies | allowed by role |
| radio | does not apply | applies | not on `radio`; on `radiogroup` |
| range | does not apply | applies | allowed (slider) |
| colour | does not apply | applies | [not allowed](https://www.w3.org/TR/html-aria/#el-input-color): no role; only global ARIA and `aria-disabled` |

- [`readonly`](https://html.spec.whatwg.org/multipage/input.html#the-readonly-attribute) makes the control not mutable, so the user cannot edit it. It bars it from constraint validation, *even on a type it does not apply to*.
- It stays focusable and submitted: only `disabled` is skipped by the [form data](https://html.spec.whatwg.org/multipage/form-control-infrastructure.html#constructing-form-data-set). Reset still resets it (*reasoned*).
- [`disabled`](https://html.spec.whatwg.org/multipage/form-control-infrastructure.html#enabling-and-disabling-form-controls:-the-disabled-attribute): not focusable, not validated, not submitted. A `fieldset` passes it down, except into its first `legend`. The only events it *must* stop are queued user clicks.
- A focused control that becomes disabled: at the next [rendering update](https://html.spec.whatwg.org/multipage/webappapis.html#focus-fixup-rule), focus goes to the document. This "will usually" fire `blur`, and possibly `change`.
- ARIA states only describe. [ARIA in HTML](https://www.w3.org/TR/html-aria/#docconformance-attr) lets `aria-disabled` stand in for `disabled` only if script does the disabling. Beside the native attribute it is SHOULD NOT when `"true"` and MUST NOT when `"false"`; the same for `aria-readonly`.

Only read.

- [`output`](https://html.spec.whatwg.org/multipage/form-elements.html#the-output-element) is the result of a calculation or of a user action. A value read from a file is neither (*reasoned*). It is labelable and never submitted. Reset restores its default value, not the last value script wrote through `.value`.
- It is a [`status`](https://www.w3.org/TR/wai-aria-1.2/#status), politely live. [ARIA in HTML](https://www.w3.org/TR/html-aria/#el-output) permits any other role, and `aria-live` is global, so `off` is permitted (*reasoned*).
- [`dl`](https://html.spec.whatwg.org/multipage/grouping-content.html#the-dl-element): a `div` may group each pair. `dd` may hold a control or `fieldset`. ARIA in HTML says `dl`, `dt`, `dd` have [no corresponding role](https://www.w3.org/TR/html-aria/#el-dl); HTML-AAM maps them to [list, term, definition](https://www.w3.org/TR/html-aam-1.0/#el-dl).
- A [`label`](https://html.spec.whatwg.org/multipage/forms.html#the-label-element) with no control is allowed. Its `for` must point at a labelable element, not at plain text.

Colour.

- [Today's text](https://html.spec.whatwg.org/multipage/input.html#color-state-(type=color)): a colour is always picked; the user cannot set the empty string. A missing, empty or unreadable value becomes opaque black. The new `alpha` and `colorspace` do not change this: there is no native "none chosen".

Empty and absent.

- [`alt=""`](https://html.spec.whatwg.org/multipage/embedded-content.html#the-img-element) makes a decorative image; no `alt` does not. [`lang=""`](https://html.spec.whatwg.org/multipage/dom.html#attr-lang) is "explicitly unknown"; no `lang` inherits.
- [Form data](https://html.spec.whatwg.org/multipage/form-control-infrastructure.html#constructing-form-data-set): an empty text field sends its name with nothing. An unchecked box, or a `select` with nothing selected, sends no entry. A file field with no file still sends an empty file.
- [`setProperty(name, '')`](https://drafts.csswg.org/cssom/#dom-cssstyledeclaration-setproperty) removes the declaration, custom properties included.
- In a style sheet `--x:;` is [a valid empty value](https://drafts.csswg.org/css-variables/#guaranteed-invalid), unlike `--x: initial`.
- *Reasoned*: `--x:;` with `color: var(--x)` leaves `color` declared. It beats earlier declarations, then fails and [acts as `unset`](https://drafts.csswg.org/css-values-5/#invalid-at-computed-value-time). Removing the line would let the earlier one win.
- [`inherit`, `initial`, `unset`, `revert`](https://drafts.csswg.org/css-cascade-5/#defaulting-keywords) are declarations and compete in the cascade; absence does not.

Source.

- [`aria-describedby`](https://www.w3.org/TR/accname-1.2/#comp_computation) takes several ids, read in the order written. A hidden target is still read; unknown ids are skipped.
- The [Practices page](https://www.w3.org/WAI/ARIA/apg/practices/names-and-descriptions/#describing_with_aria-describedby) recommends a visible description, and warns some screen readers only signal it. It says nothing about naming a value's source.

## What surprised me

- `readonly` on a checkbox holds nothing, yet switches off its validation.
- ARIA permits `aria-readonly` on `select`, checkbox and range, where HTML has no way to enforce it.

## What I could not settle

- Whether an ordinary property accepts an empty value. `color:;` should be dropped (*reasoned*), but I did not check every grammar. A parser run over all supported properties would settle it.
- Whether engines and screen readers honour `aria-readonly` on these controls, fire `blur` on disabling, or speak an `output` on redraw. That is the trial's work.

No probes: no browser work.
