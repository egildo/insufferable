# One press

## The answer

Only `disabled` stops a second press, and it costs the focus and, set during `submit`, the pressed button's `name` and `value`. `aria-busy` and `aria-disabled` stop nothing: the author checks in the handler. A reason has no native home; visible text serves before the press and touch.

## What I saw

[Probe](../../probes/working-one-press.mjs). **observed**: Playwright chromium 153.0.8010.12, firefox 155.0, webkit 26.6, alike unless said.

**Which buttons submit**

- **read** A button with no `type` submits only if it also has neither `command` nor `commandfor` ([HTML, button](https://html.spec.whatwg.org/multipage/form-elements.html#the-button-element)). With one, inside a form, it neither submits nor sends the command.
- **observed** Before the toolbar's script, the plain button, the toggle and the disclosure each submit on a click. After it, the plain one still submits; the toggle and the disclosure do nothing at all. With `type="button"`, or outside a form, they work; a `type="button"` control never submits.
- **observed** Toolbar first in the form: Enter in the field presses the toolbar's plain button, not Add, loaded or not. With only a toggle first: before the script Enter presses the toggle; after it, Add in chromium and webkit, and nothing in firefox. Firefox does the same whenever a script adds the two attributes; written in markup, it presses Add.

**Pressed twice** (click, double click, Enter in the field, Enter or Space on the button; state set in the first `submit` handler)

| State | Submissions | Note |
| --- | --- | --- |
| none, `aria-busy`, `aria-disabled` | 2 | |
| `aria-disabled`, handler checks it | 2 `submit` events, 1 acted on | the check is the author's |
| `disabled` | 1 | also stops Enter in the field |

- **observed** Real GET to a slow route: plain or `aria-disabled`, two requests; `disabled`, one, without `do=print`.
- **observed** With `disabled`, Tab then reaches the next field; the focus falls to `body`, in some engines a moment late. WebKit does not focus a button on click.

**The control under the focus stops answering** (Undo, Redo, Bold; Enter on Undo)

| Set on Undo | Focus | `tabindex="0"` | Then Right | After that, Tab |
| --- | --- | --- | --- | --- |
| nothing | Undo | Undo | Redo | leaves |
| `disabled` | `body` | Redo | nothing, stays `body` | Redo |
| `aria-disabled` | Undo | Redo | Redo | leaves |

- **observed** With `aria-disabled`, Tab straight after the press goes to Redo, inside the toolbar, because the stop moved while the focus stayed. Left and Home from Redo never return to Undo.

**Reset**

- **observed** Reset returns a field to its `value` attribute. A `value` written by script is undone; an attribute written by script becomes the new default, even over typed text. Discard means "back to the last save" only if the app writes the attribute on each save.

**Reasons**

- **observed** A click on a `disabled` button gives `pointerdown` and no `click`, to it or its parent. An `aria-disabled` one gets `click`.
- **read** HTML: a [disabled](https://html.spec.whatwg.org/multipage/form-control-infrastructure.html#enabling-and-disabling-form-controls:-the-disabled-attribute) control must not receive user clicks. ARIA: [`aria-disabled`](https://w3c.github.io/aria/#aria-disabled) is perceivable but not operable, and authors *should* change the look; [`aria-describedby`](https://w3c.github.io/aria/#aria-describedby) points at describing text. APG, guidance only: a [button](https://www.w3.org/WAI/ARIA/apg/patterns/button/) uses `aria-describedby` for a description and `aria-disabled` when unavailable; [use `disabled`](https://www.w3.org/WAI/ARIA/apg/practices/keyboard-interface/#focusabilityofdisabledcontrols) when neighbours let the control be inferred, `aria-disabled` when it must be found. I found no word in any of them on answering a press with the reason.
- **reasoned** `aria-describedby` draws nothing, so it serves touch only by pointing at visible text. Answering the press tells only afterwards, and needs a button that is not `disabled`.

**Several submit buttons** (**read**, [form submission](https://html.spec.whatwg.org/multipage/form-control-infrastructure.html#form-submission-2))

- `name` and `value`: only the pressed button's pair is sent, which tells "Print these" from "Discard these".
- `formaction`: that button sends the form to another address.
- `form="id"`: a button outside the form still submits it.

## What surprised me

- Loaded, a toggle or disclosure with no `type` in a form does not submit, but does nothing either. The toolbar's documented markup is dead inside a form; [button.md](../../../../src/components/button.md) (Sends) and [toolbar.md](../../../../src/components/toolbar.md) do not say so.
- A `disabled` button under the focus answers no arrow, in any engine.

## What I could not settle

- What a screen reader says for a description on an unavailable button: NVDA, VoiceOver.
- Touch, and installed Safari's focus: real devices.
- Whether the Firefox result is a known bug: its tracker.
