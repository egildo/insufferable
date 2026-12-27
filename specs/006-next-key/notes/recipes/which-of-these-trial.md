# Which of these? A trial

## The answer

Plain HTML answers one group: radio buttons to compare and take one, `select` to reach a known word, checkboxes to take several, sent on Save. It stops in three places. A second list rewritten by a first answer needs a script, or a server round trip. A radio group cannot be emptied again by the person. A group left empty sends nothing, not even its name.

[Specimen](../../recipes/which-of-these.html), [probe](../../probes/recipe-which-of-these-trial.mjs) (passes). Playwright: Chromium 153, Firefox 155, WebKit 26.6.

## What I saw

The specimen:

- observed, all three: with no radio checked, Tab lands on the first and chooses nothing. Space chooses. An arrow chooses the other one. Space again does not unchoose.
- observed, all three: "vr" reaches Vranja in the closed select. Arrows and letters change no checkbox. Enter saves. The switch, outside the form, acts at once and is not sent.
- observed, all three: the variety stays when the new season still has it. Otherwise the list sits on "Choose a variety", a `status` says which was lost, Save is refused, and going back to the old season brings it back.
- observed, all three: typing "su" in Season sends `change` for Spring, then Summer. The specimen keeps Vranja because it remembers what the person last chose. **The counter-case:** read the old value at each rewrite, fall back to "everything", and Vranja is gone although Summer offers it. practical-pig is written that way ([`pick.html`](/Volumes/dev/Codeberg/practical-pig/app/pick.html), `clashSets`: read).
- observed, all three: with no line at all, the rewrite to Winter takes Ida although Vranja is offered.
- observed, all three: without the `pageshow` line, Back shows Winter over Autumn's varieties and no choice. With it, Vranja returns. A variety the served page did not list (Belle) is lost after Back, and nothing says so.

The rest of one group:

- observed: `select multiple` with two chosen loses the set to one arrow in Firefox and WebKit, and in Chromium without the kit's stylesheet. With it, Chromium keeps both, and a click toggles.
- observed: a single list (`size="3"`) can be emptied by clicking the chosen option again, or by Space, only in Chromium with the kit's stylesheet. HTML says browsers [should allow it](https://html.spec.whatwg.org/multipage/form-elements.html#the-select-element) (read).
- observed, all three: no radio, no checkbox, and nothing in a list send no name at all. A server cannot tell "cleared" from "not asked" unless it knows what the form held.
- observed, all three: at page load, a saved answer that is no longer offered makes a dropdown send the first option. Marked `disabled` and `selected`, it shows but sends nothing.

The sources:

- read: HTML's [selectedness rule](https://html.spec.whatwg.org/multipage/form-elements.html#selectedness-setting-algorithm) gives a dropdown with nothing selected its first enabled option.
- read: [ARIA in HTML](https://www.w3.org/TR/html-aria/#el-input-checkbox) allows `role="switch"` on a checkbox and forbids `aria-checked` there.
- read: the APG's [radio group](https://www.w3.org/WAI/ARIA/apg/patterns/radio/) keys match what the browsers did. Its [listbox](https://www.w3.org/WAI/ARIA/apg/patterns/listbox/) recommends choosing several without modifier keys, which the native list in Firefox and WebKit does not do.

## What surprised me

- The one line the map proposes ("set the old value") is not enough. It must remember the person's choice, not the field's last value.
- HTML has a [`switch` attribute](https://html.spec.whatwg.org/multipage/input.html#checkbox-state-(type=checkbox)) (read). Of these three only WebKit knows it (observed). `choice.md` calls it Safari's.
- Perhaps no rewrite is needed: one select with an `optgroup` per season, at the price of repeating Vranja and dropping the first question (reasoned, not tried).

Documents to correct (read):

- `choices.md` says checkbox rows are not built; they draw.
- `listbox.md` omits that one key or click can discard a multiple choice.
- `choice.md` does not say when to use a switch.
- `segmented.md` does not say a radio group cannot be emptied, or that it is never a view switcher.

## What I could not settle

- unknown: whether screen readers speak the "No Vranja" status.
- unknown: pointer choice in a native dropdown, and clicks in WebKit's native list; Playwright could not drive them.
- unknown: installed browsers, touch.
- open: without script the specimen keeps Autumn's list under any season. The server must check the pair, or offer a "show varieties" button (reasoned).
