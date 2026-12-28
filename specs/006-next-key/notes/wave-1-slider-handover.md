# Slider, the handover

**Received.** Task 1.1 in `tasks.md`, the section "Slider" in `elements/values.md` and the slider's part of `values.patch`: in forced colours the value of a slider could not be seen.

**Done.** `git apply --include='*slider*' specs/006-next-key/elements/values.patch`, which applied cleanly: `slider.css`, `slider.tokens.json`, `slider.md` and `dev/slider.html`. Nothing was edited by hand. The changelog line is left to the integrator.

**Checked.**

- `node specs/006-next-key/probes/element-values-lead.mjs slider --built`, on the unchanged build: exit 1. The changed cases failed in Chromium, light and dark, with and without the ring rule: 4 and 1 pixels between 20 and 80, 0 with the rule. Firefox already held before.
- The same after the change: exit 0. Forced Chromium, light and dark: 324 pixels between 20 and 80 (320 with the ring rule), 90 between enabled and disabled. Ordinary colours in the three engines: 0 pixels changed, and the thumb 1px narrower was seen.
- `pnpm build && pnpm typecheck && pnpm test`: all passed, 111 tests. No test was broken on purpose, as none is about this change.
- `pnpm figcraft --dry-run`: Slider 0 steps. Other elements have pending steps, which this change does not touch.
- `element-slider.mjs`: thumb on the page 7.70 to 1 in light and 8.37 to 1 in dark, as the document now says.
- `dev/slider.html` in the three engines: no `list` and no `datalist`, 7 sliders. Looked at in forced Chromium and Firefox: it is as the plan says.

**Guessed.**

- "Before the change": the probe builds its own "before" from `cda1976`, not from this branch's parent. I ran the same command on the unchanged build and saw it fail.
- "No change in the drawing": I read it as no step for Slider. I did not run the dry run on the parent.
- `dev/slider.html` does not show the document's new example with an `output`. The plan asks only for `list` and `datalist` to go.

**Left.** A real Windows contrast theme, WebKit in forced colours, a screen reader and a phone: not tried. Where the example's figure stands was not tried again.

`element-slider.mjs` describes the kit before the change: it now fails one assertion in Chromium, light and dark ("looks the same at 20 and 80"). It also rewrites `notes/elements/slider-forced.png` each time it runs; I restored the file.

**Repaired.**

- **Found:** in forced colours a thumb narrower than it is tall was drawn as wide as it is tall, the outline being worked out from the block size alone. **Done:** `slider.css` takes the smaller side in both `&:enabled` thumb rules. **Seen to fail:** before the repair the new case measured 24 px where 8 is asked, in forced Chromium and Firefox, light and dark; after it, 8.
- **Found:** Firefox pulls the pointer to the marks of a `datalist` too. **Done:** `slider.md` and `elements/values.md` say Chromium and Firefox, and the CSS shown in `values.md` follows the repair. The claim about Firefox is the checkers'; it was not tried again here.
- **Probe:** the narrow thumb is held only with `--built`, since `values.patch` still has the block size and was left as it is. The case draws with the ring rule, so that only the slider's own outlines are measured.
- **Declined:** the example under `slider.md` has no script, and says so in the bullet beneath it.

After the repairs, `pnpm build && pnpm typecheck && pnpm test` passed (111 tests) and `element-values-lead.mjs slider --built` exited 0.
