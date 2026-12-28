# Wave 2, the handover of 2.1, 2.4 and 2.5

Built 28 December 2026 by one worker. “Three engines” means Chromium 153, Firefox 155 and WebKit 26.6 under Playwright. Forced colours are emulated, in Chromium and Firefox only. After the three commits `pnpm build`, `pnpm typecheck` and `pnpm test` pass, 111 tests.

## 2.1 Button

**Received.** `button.patch` without `README.md` and `manual.md`, and `button-unavailable.patch` without `specs.md`.

**Done.** Both applied clean. One commit. No edit by hand.

**Checked.**

- The new tests on the sources of `5f688c3`: the shadow root test and the colour rule test fail. The old tests on the new sources: the shadow root test fails.
- `element-actions-lead.mjs`, parts `button squeeze unavailable`, on a copy of `5f688c3` with its sheet as “shipped” and ours as “built”: every case holds. The shipped sheet shows each fault.
- One line out of our built sheet at a time, part `button`. Without `color: initial` on the ring, Firefox draws no ring. Without `border-block-end-style: none`, neither engine sees it turn.
- The same probe, part `pages`, 17,023 elements at 1280 and at 390 px, three engines: only the two Close buttons and their titles move.
- A page of our own, three engines, document and shadow root: a tab, a menu item, a sort button and a calendar's day compute every property as on `5f688c3`. With the `:not()` taken out, all four change. A plain button is drawn, in a Firefox shadow root too, where it was not before.
- And back again, on the same page: `aria-busy`, `aria-pressed`, `aria-disabled`, `disabled`, `hidden` and `aria-sort`, put on and taken off, and two states at once. All come back. In Chromium the solid button's picture differs afterwards in 12 channel values of its edge, on the old sheet too, and its computed style is the same.
- `tried-actions-shadow-page.mjs`: Firefox goes from 3 failed checks to 1, the tooltip's. Chromium has none, before or after.
- `tried-actions-neighbours.mjs`: every difference is in `dev/shadow.html` or `dev/studio.html`. Chromium also differs on `dev/shadow.html` when the old sheet is compared with itself.
- `tried-actions.mjs`: every case holds. See below how it was run.

**Guessed.** Nothing in the code.

**Left.**

- `tried-actions.mjs` and `element-actions-lead.mjs` stop at once: `icon.patch` no longer applies to `cda1976`, the commit they build from. They were run from a scratch copy with the icon left out. The probes in the repository are as they were.
- These describe the kit as it was, and now fail: `element-button.mjs`, `element-button-shadow-root.mjs`, `tried-actions-button.mjs`, `tried-actions-2-button.mjs`.
- At the join: `README.md` and `manual.md` lose `@scope`, `specs.md` gains `GrayText`. The recipe *Did it take?* is out of date in two lines, not one.
- Not tried: a screen reader, a real contrast theme, an installed browser, `dev/shadow.html` in WebKit.

**Repaired.** The words of a long label that wraps touched the button's edges. `button.md`, `dev/button.html` and the plan's words in `elements/actions.md` add `padding-block: var(--ins-space-1)`. These are words for the page; no check was written for them.

## 2.4 Link

**Received.** `link.patch`.

**Done.** Applied clean. One commit.

**Checked.** `element-actions-lead.mjs link`, three engines: on the sheet of `5f688c3` the current link computes as its neighbour. With the patch it differs, `false` and an empty value stay plain, the breadcrumb and the pagination are as they were, and the same rule with weight would change them. Put on and taken off, `aria-current` comes back to the same picture, but for the 12 channel values above in Chromium.

**Guessed.** Nothing.

**Left.** `element-link.mjs` and `tried-actions-link.mjs` describe the old kit and now fail. The recipe *A place, an answer or a view* still says the page has to draw the current link. A real contrast theme and a font with no medium face were not tried.

## 2.5 Kbd

**Received.** `kbd.patch`.

**Done.** Applied clean. One word by hand in `kbd.md`: “letters she never meant to press” is now “letters they never meant to press”. One commit.

**Checked.** `pnpm test`, and `tried-actions.mjs` finds the words in the document and on the page. Words only, so there is nothing to see fail.

**Guessed.** Nothing.

**Left.** Nothing.
