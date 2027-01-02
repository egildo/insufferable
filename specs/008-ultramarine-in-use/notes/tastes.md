# An app with other tastes

Read on 1 January 2027, in Chromium alone. Pictures are in `/private/tmp/claude-501/s/282306715132/scratchpad/p5/tastes/`; the paths below start there.

Short answer: the tasks stay possible, and the config route lets an app disagree with nearly all of the house without CSS. Three things break when it does. All three are about two states or two colours that the house keeps apart and a theme does not.

## What was looked at

- Terracotta of `dev/page.css`, on the notebook (`terra/`) and on the studio (`terra-host/`). The studio lives in a shadow root, so the block had to say `:host`, as the guide says. Under `:root` it changes nothing there (`terra/studio-*`).
- The example app with its own prefix (`consumer/`).
- Compact and ordinary density: the notebook compact (`compact/`), the studio compact as it stands and at 34px and 16px (`ordinary/`).
- My own config (`app/`, pictures in `own/`): brand hue 190, neutral hue 255 at chroma 0.02, sans headings, radius 1 and 2 at nothing, control 2.5rem, text 1.125rem, a cooler paper in light.

## Findings, the ones that matter most first

### 1. Under a warm brand, focus and a chosen thing look like a refusal

- **The task.** Fill in the example app's pantry form and see which field is refused and where the keyboard is. Tell a chosen tab from a warning.
- **Evidence.** In `states/consumer-box-dark.png` a refused checkbox and a focused one are the same drawing: 2px solid, 2px out, salmon. Oklab distance between the two rings is 0.077 in dark and 0.085 in light (the house: 0.20 and 0.34). The tint of the chosen thing and the tint of a danger note are `#fff6f4` and `#fff6f5` in light (distance 0.001) and 0.023 apart in dark; `consumer/app-rest-light.png` shows the "Recipes" pill and the warning on the same ground. `probes/tastes-states.mjs`.
- **Whose it is.** The theme generator, `scripts/theme.mjs` line 96: it moves the accent for contrast and never asks how near it is to danger. Danger is red at hue 28 (`tokens/palette.config.json` line 43), and the kit's own example brand is hue 38. The refused box draws the same ring as focus (`tokens/choice.tokens.json` line 64).
- **The change.** Let the build say, as it says when it moves the accent, that a brand near the danger's hue is close to it, and let `guide.md` give the cure: `:root { --ins-ring-color: var(--ins-color-text-1); }`.
- **Tried.** The ring in the text colour, in the example app: the distance from danger goes to 0.37 in light and 0.24 in dark (`states/consumer-ink-ring-*`). It does not cure the tint. I did not try the build's warning.
- **The case it could harm.** Not a default for the kit. An ink ring against an accent fill is 2.5:1 in light and 1.8:1 in dark (terracotta), under the 3 a ring owes, so a focused chosen day of the calendar would have a weak inner edge. Measured as colours, not pictured on the calendar.

### 2. The guide's first snippet themes half of the accent

- **The task.** Do step one of "Make it yours": copy the two lines and have a terracotta app.
- **Evidence.** `step1/notebook-rest-dark.png`: chosen rows are ultramarine blue with a terracotta bar and a terracotta box. Light is the same, paler. The strong and deep accent stay blue too, so what is under a pointer or pressed would turn blue; not pictured. `probes/views.mjs` with `CSS=guide-step1.css`.
- **Whose it is.** The recipe's words, `guide.md` lines 51 to 56. Line 154 says to keep a role with its companions, a hundred lines after the snippet that does not.
- **The change.** Write all five accent roles in the snippet, as `dev/page.css` does: `--ins-color-accent`, `-accent-strong`, `-accent-deep`, `-accent-tint`, `-on-accent`.
- **Tried.** The five roles are the terracotta of `dev/page.css`: tints, bar and box agree in both schemes (`terra/notebook-rest-*`).
- **The case it could harm.** None on a page. The snippet gets five lines longer.

### 3. "No corners" everywhere turns ok into danger

- **The task.** Make an app with no round corners. Radius 1 and 2 at nothing leaves tags, chips, the pill tab, the switch and the meter round. The one scale left to turn is `radius.round`. Then read a column of status marks.
- **Evidence.** `square/sheet.png`, kit, square and cured side by side: with `--ins-radius-round: 0px` the ok mark is an 8px square, the same shape as danger, and off is a square too. Colour is then all that parts ok from danger, which `src/components/status.css` says must not be. `probes/tastes-square.mjs`.
- **Whose it is.** One element's token, `tokens/status.tokens.json` line 33: a shape that carries meaning reads a scale an app is invited to change.
- **The change.** Let the sheet hold the disc as it holds the triangle: `small.status:not(.warn, .danger) { border-radius: 50%; }`, and drop the alias.
- **Tried.** Yes, as a rule after the kit's sheet: disc, triangle, square and ring are back.
- **The case it could harm.** An app that wanted square ok marks could no longer have them. The dock button's news dot shares the token family; not looked at.

## The experiment: a focused table row in the full accent

The ruling stands. `table/sheet.png`, rows "house full" and "terracotta full", both schemes, `probes/tastes-table.mjs`.

- The checkbox vanishes: its fill on the row is 1:1. Only the tick is left, and it no longer reads as a box.
- The focus ring vanishes: 1:1. In this table the ring is on the box, so the keyboard's place is lost.
- The amounts survive if their colour is turned too: 6.9 to 8.4:1.
- The status marks nearly vanish: the ok mark is 1.2 to 1.7:1 against the row, and it owes 3.
- A cure (box and ring in the colour of the text on the accent) brings back the box and the ring, not the marks. It is three more rules to end up where the tint and bar already are.

## Good, and not to be lost

- The config route holds. A new hue and a cool neutral came through every ground, line, text colour and the quince drawing, in both schemes. No house colour showed through in `own/`.
- The contrast gate is right and speaks plainly. My cooler paper failed, and it named the pair, both colours, the file and the ratio. Moving `ok` to another step in my light file mended it, by the documented route and with no CSS.
- Nothing had to be undone by writing CSS. Sans headings were one alias, `font.family.serif` to `{ins.font.family.sans}`. Corners, sizes and text size were one token file.
- Focus stayed easy to see on every page I looked at, and a selected tree row with focus stayed legible in terracotta (`terra-host/studio-tree-light.png`).
- Compact density on the notebook, phone dialog included, lost nothing.

## Seen, and not worth a finding

- At compact density small text and body text are both 13px, so the date under a variety is the size of its name. Weight still parts them.
- At 34px and 16px the studio's "By position" option is cut by 11px with no ellipsis (279 in 268). A list box's options are one line by design until chosen.
- Unchecked boxes in dark are the browser's grey, warm against a cool neutral.

## Not checked

- Firefox and WebKit, forced colours, paper, touch, a screen reader.
- The terracotta and my own config on states I did not picture: hover, pressed, toasts, the calendar, the menu.
- My own config on the studio, and a build of my own with a prefix of my own (the example app covered the prefix).
- A brand near green or amber. The same question as finding 1 applies to ok and warn, and I did not ask it.
