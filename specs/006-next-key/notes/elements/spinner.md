# Spinner

## The answer

The ring is not right as it is. Its document is wrong about the name, and the ring itself has two faults: a tight flex row squeezes it into an oval (Chromium and WebKit), and forced colours close it into an even circle. Words beside it do not name it, and under less motion they cannot show that work goes on.

## What I saw

Probe: [`element-spinner.mjs`](../../probes/element-spinner.mjs), exit 0. Chromium 153.0.8010.12, Firefox 155.0, WebKit 26.6 under Playwright. Names in Firefox and WebKit are Playwright's reading, not the engine's tree.

**Name.** Words are "Reading the pantry".

| Markup | Name of the progressbar | Times the words occur | Engine |
| --- | --- | --- | --- |
| words loose beside it | none | 1 | Chromium tree; Firefox, WebKit reading |
| `aria-label` and the same words (as in use) | the words | 2 | the same |
| both inside `<label>` | the words (Chromium adds a leading space) | 2 | the same |
| `aria-labelledby` on the words | the words | 2 | the same |
| ring `aria-hidden`, sentence in `role="status"` | no progressbar | 1 | the same |

- **Observed.** "Takes its name from `aria-label` or from the words beside it" is false for loose words, in `spinner.md` and in the comment in `progress.css`.
- **Read.** ARIA [progressbar](https://www.w3.org/TR/wai-aria-1.2/#progressbar): a name is required and comes from the author, not from content. [HTML-AAM](https://www.w3.org/TR/html-aam-1.0/#x4-1-7-other-form-elements-accessible-name-computation), "Other Form Elements": `aria-label` or `aria-labelledby`, else `label`, else `title`. That `progress` falls under this heading is **reasoned**.

**Motion and colour.**

- **Observed, all three.** With less motion, two pictures 700 ms apart are identical. With ordinary motion they differ.
- **Observed, Chromium and Firefox, forced colours (emulated), light and dark.** Both border colours become one, and the ring is an even circle. It does not disappear.
- **Observed, trial cure.** Inside `@media (forced-colors: active)`, `border-block-end-style: none` leaves an arc that still turns, names no system colour, keeps 16 by 16, and leaves the ordinary drawing's ring unchanged. The gap is a taper at the bottom. Dropping two sides (also `border-inline-end-style`) gives a plainer half ring. Written outside the media query, one side removes part of the ordinary track.

**Shape.** 160 px wide, left to right and right to left.

| Place | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| flex row, long sentence | 7 or 8 by 16 | 16 by 16 | 8 by 16 |
| flex row, one long word or unwrapped sentence | 4 by 16 | 16 by 16 | 4 by 16 |
| grid, line of text, heading | 16 by 16 | 16 by 16 | 16 by 16 |

**Observed.** `flex: none` holds it at 16 by 16 everywhere. The tool's `#wait` is such a flex row (**reasoned**: it squeezes once the words are wider than the space).

**Examples.**

- **Observed.** `dev/progress.html` puts a ring in `<button disabled>`. Chromium names that button "Saving Saving". Holding the ring, it is 92.5 px against 68.5 px for the plain button. With `aria-busy="true"` it stays 68.5 px, and is named "Saving". The page is wrong and `spinner.md` is right.
- **Observed.** Both pages show "Loading the pantry" beside a ring named "Loading".

**A value by mistake.** **Observed:** `value="40"` still turns, **also under less motion**, in all three; Chromium's tree gives value 40. **Reasoned:** the still rule matches only `:indeterminate`.

## What surprised me

- The value case ignores the person's motion setting.
- Every naming markup that keeps the ring in the tree says the words twice; only hiding the ring says them once.

For the document: write either a visible sentence with the ring `aria-hidden="true"`, or a ring with `aria-labelledby` pointing at the sentence. The first says it once but drops the progressbar, so the sentence must carry "waiting". For CSS: `flex: none`, the forced-colours line, and the still rule extended to `.spinner` with a value (that rule is shared with the bar).

## What I could not settle

- What any screen reader speaks, for one occurrence or two, or for a progressbar at all. VoiceOver and NVDA would settle it.
- Whether a `role="status"` sentence is announced when the app writes it. The probe loaded it with the page, and the tool hides and refills `#wait`.
- A real Windows contrast theme; only emulation was used.
