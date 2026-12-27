# Button, the unavailable button and Icon, tried

**The answer.** Button and Icon work as planned: each patch applies to a fresh copy of `cda1976`, the tests pass (108 and 111), and every case in the plans is repaired. The GrayText rule for the unavailable button repairs its case but breaks one of Button's: in Firefox, a button that is busy and `aria-disabled` shows its words through the ring. `&[aria-disabled='true']:not([aria-busy='true'])` mends it.

Probes: [button and unavailable](../../probes/tried-actions-2-button.mjs), [icon](../../probes/tried-actions-2-icon.mjs), [their copies](../../probes/tried-actions-2-copy.mjs). Chromium 153, Firefox 155, WebKit 26.6 under Playwright. Forced colours are emulated, in Chromium and Firefox only. Names in Firefox and WebKit are Playwright's reading of the page, not the engine's tree.

## What I saw

### Button

All **observed**.

- The busy button in a `span` with a `title` is named by the title as shipped, and "Status" after. All three.
- The long title squeezes Close to 23 px in a dialog and in a drawer; after, 34 px. Cancel and Save keep their widths (Firefox rounds by one). All three.
- Shadow root: as shipped Firefox draws no button; after, the free button and the calendar's head, and no tab, menu item, sort button or day.
- Forced colours, light and dark: as shipped all nine toggles look alike by my threshold (the plan counted 7 and 6 of nine identical); after, all nine differ. The ring does not turn as shipped and does after.
- Control: in ordinary colours the ring is unchanged, and still under reduced motion.
- Neighbours: 749 buttons on `dev/` (642 in WebKit, where some page scripts fail with either sheet), at rest, pressed, disabled, unavailable and busy, and in Chromium hovered, active and focused. The one difference is `flex-shrink` on icon buttons. So leaving `@scope` lets no other kit rule win on these pages.

### The unavailable button

- **observed** As shipped, and with `button.patch` alone, available and unavailable differ by no pixel: nine variants, pressed or not, light and dark.
- **observed** With the rule all differ. In Firefox the margin is small for an icon alone, not pressed (42 pixels).
- **observed** Busy and `aria-disabled` together, Firefox: the words are clear without the rule and grey with it, under the ring. The mend keeps them clear. Pages written to today's `button.md` have this pair, since it advises `aria-disabled` while busy.
- **observed** Menu items and sort buttons are not reached and stay alike. **Reasoned:** so do tabs and calendar days, a day out of range among them. The document should not say "every button".
- **observed** A `kbd` inside stays black in Chromium, grey in Firefox.
- **observed** The rules test fails on both declarations, as the plan says. Ordinary colours: not a pixel differs.

### Icon

All **observed**.

- The plan's config stops the shipped build ("No icon named quince-mark"). Without `out` it builds with two rules. After the patch it builds with seven, and the font grows by 400 bytes.
- The breadcrumb, both sort marks, the tree's chevron and the calendar's arrow are blank before and drawn after. All three.
- A 512 grid and a missing `viewBox` stop the build, naming icon and file. The example app builds.
- With no script the name starts with `U+eae5` as shipped and is "Messages" after, in a button and a link, with no pixel changed. A style override alone does the same.
- A labelled icon keeps its name. The new warning names the config.

## What I had to guess

- **Unavailable:** "its forced-colors block" exists only once `button.patch` is in. The order is not said.
- **Unavailable:** how `test/rules.test.ts` should let the colour through (this file only? this block only?), and what `button.md` then says. Neither is written.
- **Button and Icon:** nothing.

## What surprised me

- `viewBox="0.0 0.0 24.0 24.0"` and `viewBox = "0 0 24 24"` are on the grid and valid, and are refused (**observed**).

## What I could not settle

- A real Windows theme, installed browsers, a screen reader.
- Whether GrayText reads as "not now" or only as fainter.
