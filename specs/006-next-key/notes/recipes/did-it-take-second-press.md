# The second press

## The answer

A flag on the form, set in the `submit` handler with an early `preventDefault()`, is the only candidate that stopped every route tried, sent the pressed button's `name` and every field, and left the focus where it was. `aria-busy` shows the wait and `aria-disabled` adds no protection. The flag's price is that a different button pressed meanwhile is silently ignored.

## What I saw

**observed**, [probe](../../probes/recipe-did-it-take-second-press.mjs): Playwright chromium 153.0.8010.12, firefox 155.0, webkit 26.6, alike unless said. Two submit buttons named `do`; presses 100 ms apart; the first request answered slowest. The control sent two. After an answer, every candidate accepted a plain press.

Counts are requests. "Same button" is double click, Enter twice in the field, or click then Space. "Other button" is Print then Discard, or the reverse.

| Candidate, set in `submit` | Same button | Other button | Navigating form receives | Focus, tree | Cost, and who pays |
| --- | --- | --- | --- | --- | --- |
| nothing | 2 | 2 | all | stays | The app does the work twice. With `fetch` the person sees the **first** answer, which came last |
| flag | 1 | 1 | all | stays; plain button | Writer: handler and clearing. Person: nothing shows; the other button is ignored |
| flag, `aria-busy` | 1 | 1 | all | stays; `busy` | as above, but the wait shows |
| flag, `aria-busy`, `aria-disabled` | 1 | 1 | all | stays; `busy`, `disabled` | Person: button greys (below) |
| `disabled`, pressed button | 1 | **2** | **no `do`** | to `body` | Person loses place. Server cannot tell which button |
| `disabled`, all buttons | 1 | 1 | **no `do`** | to `body` | as above |
| `disabled` in `setTimeout` 0 | 1 | **2** | all | to `body` | Person loses place |
| `disabled` on `formdata` | 1 | **2** | all | to `body` | Person loses place |
| `fieldset` disabled | 1 | 1 | **nothing, not even the field** | to `body` | The work is lost |
| `inert` on form | 1; **WebKit 2 for Enter** when navigating | 1 | all | to `body`; ignored in tree | Person: the whole form leaves the tree |

- **observed** With `fetch`, reading the form before setting the state keeps everything. Set first, `disabled` loses `do` and the `fieldset` loses all.
- **observed** Flag, Discard then Print: the person sees the answer about Discard. Without a flag, navigating, the server receives both and the browser shows only the second.
- **observed** WebKit does not focus a clicked button: focus is `body` and Space sends nothing.
- **observed** Two `b.click()` in one task send one navigating request, so a test without a gap passes with no guard. **read** HTML replaces a form's pending [navigation](https://html.spec.whatwg.org/multipage/form-control-infrastructure.html#plan-to-navigate).

**Back.** **observed** `pageshow.persisted` was never true: the page loaded afresh, no state survived, the field was restored. A handler clearing on `persisted` worked when I dispatched the event myself, a trial of the handler, not of the browser. **read** MDN: [`pageshow`](https://developer.mozilla.org/en-US/docs/Web/API/Window/pageshow_event) fires on return from the back/forward cache.

**Refusal by the browser** (empty `required` field). **observed** Set on `submit`, no candidate set anything. Set on `click`, every one did, and the button was then dead though the field was filled (the `fieldset` even blocks filling it). With a valid field, state on `click` through `disabled` or the `fieldset` sent **nothing at all**. **read** A disabled button's [activation](https://html.spec.whatwg.org/multipage/form-elements.html#the-button-element) returns early, and `submit` fires only after validation ([algorithm](https://html.spec.whatwg.org/multipage/form-control-infrastructure.html#form-submission-algorithm)).

**The look.** **observed**, computed colours and screenshots I looked at (chromium):

| Busy button, light | without `aria-disabled` | with it, or `disabled` |
| --- | --- | --- |
| outlined edge | 137,135,132 | 226,224,221 |
| solid ground, arc | 28,26,24; 253,252,250 | 247,245,241; arc unchanged, **1.06:1** |
| pressed toggle ground, arc | 64,60,196; white | 226,224,221; arc unchanged, **1.32:1** |

Dark is alike (1.26:1, 1.68:1). The track still shows, so the arc becomes a gap in the ring. Solid and pressed read as unavailable, and the toggle no longer reads as pressed; outlined only fades its edge. The focus ring stays. [button.md](../../../../src/components/button.md)'s busy-arc contrast rows do not hold once its "also `aria-disabled`" is followed.

## What surprised me

- `formdata` and a zero timeout keep the name and stop the same button, yet neither guards the other button.
- WebKit let a second Enter through an `inert` form, in both runs.
- **read** Implicit submission presses the form's [first submit button](https://html.spec.whatwg.org/multipage/form-control-infrastructure.html#implicit-submission). With only Discard disabled, Enter in the field sends Print.

## What I could not settle

- A page really kept in memory: an installed Safari, Firefox and Chrome, by hand.
- **read** MDN says Firefox [keeps a button's scripted `disabled` across loads](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Attributes/disabled). A Playwright reload did not show it. An installed Firefox would settle it.
- Chromium's tree cannot be read while a navigation is pending; it comes from the `fetch` form.
- Once, Firefox sent nothing on the press after Back (flag with `aria-disabled`). Two reruns did not repeat it.
