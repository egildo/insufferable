# The slider and listbox plans, tried

**The answer.** Both plans repair their failing case as written, and both patches apply and build. Neither holds all it says. In Firefox the disabled slider's thumb is a grey disc, not an empty ring. The listbox rule leaves a long option widening the page in any parent that sizes itself to its content, a table cell among them, and in a narrow WebKit list the chosen option can no longer be read whole.

Probes: [slider](../../probes/tried-values-slider.mjs), [listbox](../../probes/tried-values-listbox.mjs). Each lays the rules over the shipped kit. Chromium 153, Firefox 155, WebKit 26.6 under Playwright. `FAILS` in them marks the findings below.

## What I saw

**observed** In a fresh copy of `cda1976`: `git apply` with each plan's `--include` is clean, the kit builds, the rules, tokens, keys, standard and dates tests pass, the built stylesheet differs only as intended, and the Figma dry run shows no steps for Slider or Listbox. The lead's proofs pass.

### Slider

- **observed** The case holds. Forced colours, shipped, Chromium: 4 pixels tell 20 from 80, none with the ring rule. Fixed: over 300, light and dark, with and without the rule. Focus and right to left still work.
- **observed** Firefox, fixed: the disabled thumb stays filled, grey where the enabled one is black. The plan and the new `slider.md` say "empty ring".
- **observed** Ordinary colours: the control (thumb one pixel narrower) is seen, and `dev/field.html` is unchanged. One pixel differed in focused Chromium in dark, on a page of several sliders; with one slider, none.
- **observed** The ratios are 7.70 and 8.37.
- **observed** `datalist`: Chromium pulls a click to 500. Firefox did so in one run of successive clicks on one slider and in no other. WebKit does not.
- **observed** The new example in `slider.md` puts the `output` on its own line under the slider, which takes the full width. The text says "beside".
- **observed** Playwright's WebKit answers the forced-colours query and draws as before, so it proves nothing.

### Listbox

- **observed** The case holds: `dev/listbox.html` goes from 333 to 320 in Firefox and from 579 to 320 in WebKit, and likewise at 390. The control, shipped, is wider.
- **observed** A short list keeps its width in twelve of thirteen containers, and `dev/field.html`'s forty controls do not move.
- **observed** Still too wide in Firefox and WebKit, exactly as shipped: in a table cell, an inline-block, a float and an absolutely placed box. So the plan's unknown, the table cell, is a failure. Chromium is fine. **reasoned** A percentage cannot cap a list inside a box that takes its width from the list.
- **observed** Beside a text field in a flex row at 320, the short list shrinks from 83 to 72 in Firefox and from 87 to 72 in WebKit. Firefox had no overflow there to repair. Chromium already squeezes it to 99.
- **observed** Keys on a list of several are as the plan says, and the rule changes none. Chromium with the kit keeps the set on arrows and a letter; its click adds. A click in WebKit could not be driven.

## What surprised me

- **observed** Once narrowed, a long chosen option wraps only in Chromium. WebKit cuts it at the list's edge, with no sideways scroll (scroll width equals width). Before the repair the reader could scroll the page to its end. So in WebKit one fault is traded for another. Firefox cuts it too, but the list is wider inside than out (560 against 302), so **reasoned** it can be scrolled. The sheet promises it can be read whole.

## What I guessed

The override adds the ring rule from the lead's probe and writes the tokens as the scale variables they resolve to (`--ins-space-3`, `--ins-size-box`), in `ins.components`. The neighbour for both is the field.

## What I could not settle

A real Windows theme, a real phone, or WebKit wrapping. I tried no repair for the shrink-to-fit parents or the squeezed row. The smallest honest change is to the words.
