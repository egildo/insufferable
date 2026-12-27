# Telling beside the work

## The answer

Words the person cannot do without go on the page: only those were read by keyboard, tap and without script with the half-typed word left whole. Between disclosure and popover the fact is that the disclosure stays open when a finger returns to the field and the popover closes; a tooltip is gone on return and may never appear. An inspector needs no layer: the `aside` kept the list usable at both widths.

## What I saw

Probe: [telling-beside-the-work.mjs](../../probes/telling-beside-the-work.mjs) (arguments `help`, `hint`, `panel`, `dialog`). Engines under Playwright: Chromium 153.0.8010.12, Firefox 155.0, WebKit 26.6. All lines are **observed** unless marked.

**Description while closed** (Chromium only):

| Placement | Description | Keyboard stops to read and return |
| --- | --- | --- |
| visible words | the sentence | none |
| `details` | **empty** | Tab, Enter, Shift+Tab |
| `div popover` | the sentence | Tab, Enter, Shift+Tab |
| tooltip | the sentence | Tab, Shift+Tab |
| no description; misspelled id | empty (the control cases) | |

- Shift+Tab back selected the whole field in all three engines, so the next letters replaced "bru". Disclosure and popover help were still shown; the tooltip was not.
- WebKit's Tab skipped buttons (Option+Tab reached them), not `summary`.
- Tap, with and without the kit's script: visible words, `details` and popover were reached everywhere.
- Tap on the tooltip's button: nothing in Chromium or WebKit. Firefox showed it, with the script only. [tooltip.md](../../../../src/components/tooltip.md) says a touch is ignored.
- Without script, the tooltip still works by keyboard in Chromium and does not appear in Firefox or WebKit.

**The tooltip's platform**

| Engine | `interestForElement` | `popover="hint"` | `interest-delay` |
| --- | --- | --- | --- |
| Chromium | yes | yes | yes |
| Firefox | no | **yes** | no |
| WebKit | no | **yes** | no |

- In October, [decisions.md](../../../../decisions.md) had hints only planned for Firefox and did not confirm Safari.
- The control's own `aria-describedby` survived.
- Pointer moved from the control onto the hint: it stayed in Chromium and vanished in Firefox and WebKit. **Read**: the kit's fallback listens only to the control; WCAG [content on hover or focus](https://www.w3.org/TR/WCAG22/#content-on-hover-or-focus) requires that the pointer can reach the added content.
- One Escape with a hint open inside a popover, or inside a modal dialog, closed **both** in all three engines. A popover in a modal dialog, no hint, took two.
- **Read**: `interestfor` is not in the HTML standard; its [pull request](https://github.com/whatwg/html/pull/11006) is open. The APG [tooltip](https://www.w3.org/WAI/ARIA/apg/patterns/tooltip/) pattern is unfinished.

**The inspector**

| | `aside` | `popover="manual"` | `dialog.drawer`, `show()` |
| --- | --- | --- | --- |
| click and type in the list, 1200 px | yes | no, it covers filter and records | yes |
| the same, 390 px | yes | no | records covered |
| Escape closes it | no | no | no |
| Tab from the opener | no opener; list, then panel | panel, then list | list, then panel |
| covers at 390 px | nothing, sits below the list | filter and records | filter's centre and records |

**Opening without modality, and `closedby`**

- **Read**: the standard's [command list](https://html.spec.whatwg.org/multipage/form-elements.html#attr-button-command) has no `show`; all three ignored `command="show"`.
- A `<dialog popover="manual">` opened by `toggle-popover` was non-modal, took focus, and needed no script, so our documents' "no command" holds for `show()` only. With `class="drawer"` it lay wholly off screen.
- `closedby` behaved identically in all three. After `show()`, absent or `none` ignores Escape and outside clicks; `closerequest` closes on Escape; `any` closes on both.

## What surprised me

- The closed popover describes the field and the closed `details` does not, so essential words folded into a disclosure are lost to the description, at least in Chromium.
- Without script, Chromium still gave the tooltip's button the sentence as its description, from `interestfor` alone. tooltip.md says a screen reader does not hear it.
- Against the brief: the `aside` does not do everything the drawer does. It has no closed state and takes no focus, and a drawer can be given Escape.

## What I could not settle

- Descriptions in Firefox and WebKit: Playwright exposes no engine tree for them. A screen reader by hand would settle it, for all three.
- Touch is emulated: long press was not tried. A phone would settle it.
- Why one Escape closes two layers, and whether a key press or click in between separates them.
