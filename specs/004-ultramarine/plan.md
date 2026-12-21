# 0.5.5: Ultramarine

**Input.** The design handoff *insufferable / Ultramarine, design handoff 01* (21 December 2026), read from
`~/Downloads/Ultramarine`: `START-HERE.md`, `DESIGN.md`, `QA.md`, `COVERAGE.md` and the 24 drafts under `issues/`,
U01 to U24. Its baseline is c422f96, byte for byte; `main` has moved only by 0.5.1, which touches packaging, so every
draft applies to the current tree.

**What 0.5.5 is.** The look the author chose, study B, Ultramarine: an ultramarine accent that marks what is selected,
an ink main action, metadata that steps back, and the 24 drafts carried out on the elements they name. No element is
added, no markup contract changes, no state moves out of the app. The version skips 0.5.2 to 0.5.4; a version is never
reused, and skipping one costs nothing.

## The rulings

Ruled 21 December 2026 by the author, as four answers, each the recommended one:

1. **Scope: all 24 drafts,** in waves, each wave built and checked before the next.
2. **The grey stays warm paper,** hue 80 at chroma 0.005. Only the accent changes: ultramarine on paper, as the
   pigment. The study's cool greys (hue 285) are not taken.
3. **The main action is ink.** The solid button is near-black with a light label in light, and the reverse in dark.
   Ultramarine marks selection, pressed toggles, focus and links, and nothing else.
4. **Density is the app's choice, and is fixed.** Controls stay 34px by default. The base stops writing the body's
   text style on the root, so the rem stays the reader's and an app's two density overrides give exactly a 29px
   control with 13px text. The Studio page opts in, as an app would.

What the handoff left as proposals and this plan settles, for the author to overrule at review: the ultramarine is
pinned at `blue.600` to `#403cc4` (OKLCH 0.455 0.204 276); the family keeps its name, `blue`; the dark accent is
whichever step lands nearest `#aaaaff` (OKLCH 0.771 0.121 283); the ink is three new roles, `ink`, `inkStrong` and
`onInk`, gated like the accent.

## Constraints every task keeps

- The principles of `specs.md` and the constitution: native elements, ARIA states as selectors, light DOM, commands
  in through the Invoker Commands API, the app owns state, the Toghen token pipeline, consumer styles win by layer.
- The eleven token rules held by `test/rules.test.ts`: an element's token is an alias of a role or a scale, logical
  keys, a description on every token, nothing declared and never read, no colour or easing named in a stylesheet.
- The element standard held by `test/standard.test.ts`: each page in `dev/` keeps its sections in order, each document
  its twelve headings.
- `study.css` in the handoff is a record of an experiment. No id, raw value, demo-hiding rule or invoice rule from it
  enters the kit.
- Nobody commits, pushes, publishes or tags. Agents leave their work uncommitted; the integrator collects it.

## How the work runs

**Roles.** The integrator is this session. The lanes are Sonnet agents, one per group of files. The reviewer is a
fresh Sonnet agent that reads the integrated diff without the lanes' reasoning.

**Wave 1, the foundations,** one lane, in the main checkout: U01, U02, U03. Everything else reads its colours and its
density, so it runs alone and first.

**Checkpoint 1,** the integrator: build, typecheck, test; the browser checks of wave 1; the five worktrees cut.

**Wave 2, five lanes at once,** each in its own worktree, each owning its files and nothing else:

| Lane | Owns (stylesheet, document, tokens, component file, dev page) | Drafts |
|---|---|---|
| A · Selection and the tree | tree, listbox, table, combobox | U04, U05, U10, U13 |
| B · The inspector and notices | properties, field, card, chips, callout, toast, log | U06, U08, U21, U20 for chips |
| C · Panes, type and navigation | shell, toolbar, tabs, breadcrumb, pagination, segmented; `tokens/type.tokens.json` | U07, U09, U11, U12 |
| D · Inputs and layers | choice, choices, calendar, menu, popover, tooltip, kbd, dialog, drawer, disclosure, divider | U14, U15, U16, U17, U18 |
| E · Detail and feedback | avatar, icon, tag, count, status, meter, progress, slider, skeleton, spinner, button, empty | U19, U20 for tag, count and status, U22, U23, U24 |

An element's files are `src/components/<name>.css`, `.md`, `.component.kdl` and those of its parts (the tree's
`treerow`, the menu's `menuitem`), `tokens/<name>.tokens.json` and `dev/<name>.html`.

**Shared files belong to the integrator:** `specs.md`, `guide.md`, `manual.md`, `README.md`, `decisions.md`,
`CHANGELOG.md`, `package.json`, `src/base.css`, `src/color.ts`, the theme, palette, scales and vocabulary tokens,
`dev/page.css`, `dev/page.js`, `dev/index.html`, `test/`. A lane that needs one changed writes the change, in words or
as a diff, in its report. `dev/studio.html` is shared too: a lane may edit only the markup of its own elements in it,
and the integrator merges the hunks.

**Checkpoint 2, the integration:** the five patches applied, the shared documents written, the full checks, the
browser matrix, the library's dry run, the review.

## The worktrees

Cut by the integrator after checkpoint 1, so that wave 2 starts from wave 1 without a commit:

```sh
git worktree add --detach <scratch>/wt/<lane> HEAD
git diff --binary HEAD | git -C <scratch>/wt/<lane> apply      # wave 1, uncommitted
(copy wave 1's new files)                                        # if any
git -C <scratch>/wt/<lane> add -A                                # the index is the lane's starting point
ln -s /Volumes/dev/Codeberg/insufferable/node_modules <scratch>/wt/<lane>/node_modules
```

A lane never stages and never commits: its work is what `git diff` shows against the index, plus its new files.
The integrator collects it with `git add -N -- . ':!node_modules'` and `git diff --binary`, and applies it to the main
checkout with `git apply --3way`.

## How a lane checks its work

1. `pnpm build`, `pnpm typecheck`, `pnpm test` pass in its own tree.
2. It serves its tree on its own port (lane A 8101 to lane E 8105), and captures each page it touched, before and
   after, in both schemes, with headless Chrome:
   `"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --disable-gpu --hide-scrollbars
   --user-data-dir=<tmp> --window-size=1320,1600 --virtual-time-budget=4000
   --blink-settings=preferredColorScheme=1 --screenshot=<file> <url>` (`=1` light, `=0` dark; this Mac runs dark,
   so a capture without the flag is dark). At 390 wide for the drafts about narrow widths. It reads the captures
   itself.
3. It stops its server.
4. It does not drive the built-in browser: one driver, the integrator. Measurements and states a picture at rest
   cannot show (focus, hover, right to left by the switch, zoom, the 323px pane) go in its report, each with the page,
   the state and the snippet to run.

**A lane's report,** its last message, per draft: what changed, by file; what was checked and the result; what was
not; what it asks of the integrator (a shared file, a studio hunk, a measurement); any place a draft's proposal was
wrong or not taken, and why. Written in the project's register: names, not identifiers; prose, not lists of paths.

## Wave 1 · The foundations

### U01 · The ultramarine accent

- `tokens/palette.config.json`: the `blue` family to hue 276, its lock `"600": "#403cc4"`; its descriptions say the
  accent is the selection, the focus ring, the link and a pressed control, no longer the solid button.
- `pnpm palette` writes `tokens/palette.tokens.json`. Read the ramp before using it: a lock of this chroma can push
  the light steps out of gamut, and gosfuig's answer is fact to work with, not to fight.
- The roles in `tokens/theme.light.tokens.json` and `theme.dark.tokens.json`: light accent stays at `600`; the dark
  accent moves to whichever step is nearest `#aaaaff`, with `accentStrong` and `accentDeep` a step and two lighter;
  the tints compared with `#eeefff` in light and `#303056` in dark, and moved a step only if they read wrong.
- The gate in `src/color.ts` must pass unmoved, with every pair named in a test run: text on the accent, the accent
  on the surface, the fill and its tint, in both schemes.
- The link keeps its underline in running prose.
- `specs.md`, Colours: the table's accent rows and the paragraph that pins the blue to `#0a6fb8`.

### U02 · Ink for the main action, ultramarine for selection

- Three roles in both theme files: `ink` (light `gray.950`, dark `gray.50`), `inkStrong` under the pointer (light
  `gray.800`, dark `gray.200`), `onInk` (light the paper, dark `gray.950`). Each with its description. The pairs
  `onInk` on `ink` and on `inkStrong` (4.5) and `ink` on the surface (3, a control's boundary) join the gate.
- `tokens/button.tokens.json`: the solid button reads `ink`, `inkStrong` and `onInk`. A pressed toggle
  (`aria-pressed="true"`) reads the accent and `onAccent`, and keeps them under the pointer. Disabled is unchanged.
  The danger intent, if the button has one, keeps the danger.
- The toolbar's pressed toggles follow the button's tokens; its own file changes only if it names a colour of its own.
- The theme generator (`scripts/theme.mjs`): the ink roles read the grey, so a generated theme's neutral carries them;
  confirm a generated theme still passes the gate, and that `examples/app` builds.
- `src/components/button.md` and `toolbar.md`: the states and the contrast table. `button.component.kdl` if a drawing
  names a token that moved.

### U03 · Density that does not compound

- `src/base.css`: the page's text style moves from `:root, :host` to `body, :host`; colour, ground and `color-scheme`
  stay where they are. At the default this changes nothing, since the body size is `1rem`.
- `dev/density.html`: the two overrides now give a 29px control and 13px text, with body text unchanged; its comment
  gives the new figures in place of the 23.6px finding.
- `dev/studio.html`: the studio opts in with the same two overrides on its host. Target from the handoff: the first
  tree row 29px at 1440 by 920.
- A button, an input and a select in one row share a baseline at the default, at compact, at 200% zoom and at an
  enlarged default text.
- The lane writes, for the integrator: the guide's density section (the two overrides, what they do, that they are an
  app's choice), and the "Density" item of the token refinement's open list, closed.

## Wave 2

Each draft below names what to do; the draft's own file under the handoff's `issues/` names its acceptance and its
starting files, and is read first.

### Lane A · Selection and the tree

- **U04, tree labels.** At a 323px pane, *Paola Esempio* and `.name` both show. The tag and the code step back: the
  code reads the code style, 13px, which closes the open item in the house fonts ruling (the class drawn at the row's
  16px); the gaps shrink. Guides and chevrons stay aligned through three levels. The tree's drawing follows.
- **U05, selection and focus.** The selected row of a focused tree takes the full accent with `onAccent`, and
  everything inside (tag, code, count, chevron) inherits the ink. When focus is elsewhere, the selection keeps a tint
  and a persistent marker, an accent bar on the inline start. The focus ring stays its own and moves without moving
  the selection. The same rule for a listbox's selected option and a table's selected row. Forced colours:
  `Highlight` and `HighlightText` for selection, the ring in `CanvasText`. Native list painting varies by system; say
  where it does.
- **U10, amounts.** Numeric cells and their headings end-aligned and in tabular figures, by a selector the markup
  already states where one exists (a cell holding one `<data>`), by a class only where none does. Text columns keep
  their default. The studio's invoice amounts and a sortable column, in right to left.
- **U13, long options.** The listbox demo stays inside a 390px viewport. A long option is contained in its own box;
  the focused or selected one can be read whole, by wrapping, without script. The combobox the same.

### Lane B · The inspector and notices

- **U06, the empty unit column.** One rule in `properties.css`: a value control followed directly by the reset spans
  the unit's column, `:is(input, select):not([type=checkbox]):has(+ button) { grid-column: 3 / -2 }`. Measured by
  the integrator on 21 December in the studio at 1440 by 920: the amount went from 66px for 86px of text to 132 for
  132, and every reset stayed at one x. The lane writes it, its comment and its document, and checks the long value,
  the conflict shown, and taking and keeping a value.
- **U08, adjoining rule cards.** Cards that adjoin in a list share one rule; a card that stands alone keeps its edges.
  The chips wrap above the divider; the next heading keeps its gap.
- **U20, chips.** A chip that can be removed shows its removal as a button with a name, not as colour.
- **U21, conflict ownership.** The notice stays against its field, shows the incoming value with its unit, and its
  two actions wrap without crowding. The same severity compared in the callout, the toast and the log; a warn variant
  added to the toast or the log only where the element already has severities and lacks this one.

### Lane C · Panes, type and navigation

- **U07, pane headings and grips.** The shell's pane headings share a baseline; the splitter's grip keeps its place
  and its hit area as a pane narrows and a dock closes; a long document path ellipsises before the theme control
  shrinks.
- **U09, the typefaces' jobs.** Archivo for the application's headings, Plex Serif for authored titles, Geist Mono
  for selectors, paths and key names; amounts in tabular figures of the sans before any change of family. Code in a
  label stays subordinate to it. Mostly a statement: the lane writes the paragraph for `specs.md`, Typography, and
  changes a token only where an element breaks the statement.
- **U11, long navigation.** Tabs at 390 and 320 scroll within their strip, the focused tab comes into view (the
  browser does it on focus), and its ring is not clipped. Breadcrumbs with long names and pagination with three-digit
  pages hold at 320.
- **U12, segmented labels.** Find what overflows the demo first (508px at 390). A label may wrap to three lines;
  options keep joined edges and equal heights, and the checked one stays visible.

### Lane D · Inputs and layers

- **U14, choice marks.** Checkbox, radio and switch marks align to the label's first line, at both densities; a
  wrapped description indents to the label. Checked, invalid, disabled.
- **U15, the calendar.** Today a fine ring, the selection the accent fill, focus the outset ring; all three can fall
  on one day and still read. Days of the next and previous months stay distinct.
- **U16, menu and popover inset.** Icons, labels, shortcuts and submenu marks line up on one inset; a menu with no
  icons has no empty gutter. A long tooltip and a chord of keys near the viewport's edge.
- **U17, one elevation.** A dialog and a drawer share the backdrop and the edge; their titles, close buttons and
  footers stay visible while long content scrolls.
- **U18, disclosures and dividers.** The chevron aligns to the first line of the summary; nested disclosures and
  adjacent dividers draw no doubled rule; opening a section moves no sibling heading sideways.

### Lane E · Detail and feedback

- **U19, icons and avatars.** Tabler's glyphs and the avatar's initials balanced against Archivo at both densities;
  the chevron, restore and close optically centred; hit areas kept; the fallback initials checked.
- **U20, tags, counts, status.** Tags quieter, for classification; counts in tabular figures with room for three
  digits; a status carries a shape or word as well as its colour, so a three-digit badge and a warning read in grey.
- **U22, measurement and adjustment.** A meter, a progress bar and a slider at 0, 50 and 100: the thumb is the
  slider's alone; the track stays visible on a raised surface; labels align with values. This rules the open
  question whether tracks read `sunk`: the lane proposes, with captures.
- **U23, loading geometry.** Skeleton lines match the content they stand for; a busy button keeps its width, the
  spinner in reserved space; with reduced motion a still cue remains.
- **U24, empty states.** One empty state that fits a 280px pane and a full page: a short heading, a short
  explanation, one action, by a container query on its own box. The icon and the action are never cropped.

## Checkpoint 2 · The integration

1. Apply the five patches; merge the studio's hunks; resolve by the owner's intent.
2. The shared documents: `specs.md` (colours and ink, typography's jobs, density), `guide.md` (density; the ink roles
   in what an app may set; that a brand now colours selection and not the main action), `manual.md` where it says the
   solid button is the accent, `README.md` if it shows the accent.
3. `decisions.md`: one entry, *Ultramarine*, dated 21 December 2026, with the four rulings, what was considered and
   rejected (the cool greys, 29px by default, the accent solid), what was checked, what was not. The open items it
   closes: density, the tree row's class, the tracks.
4. `CHANGELOG.md`: `## 0.5.5 — <date>`, with every custom property added, renamed or re-pointed, and the visible
   changes an app will see: the accent, the main action, metadata.
5. `package.json` to 0.5.5.
6. `pnpm build`, `pnpm typecheck`, `pnpm test`; `npm pack --dry-run` counted against 0.5.1.
7. The browser matrix, by the integrator, in the built-in browser on `dev/`: every page light and dark, and themed
   (the terracotta second hue); right to left on the drafts that name it; the Studio at 1440 by 920 with the
   handoff's snippet (first tree row 29, amount 132 for 132), the selected label at a 323px pane, scroll widths at 390
   for the listbox, segmented and tabs pages within 390; focus moving through the tree without moving the selection;
   200% zoom on the density page; `dev/shadow.html` still passing. Not reachable here and said so: forced colours,
   Firefox, Safari, Electron, a screen reader, touch.
8. `pnpm figcraft --dry-run`, its plan read and reported. The real sync rewrites the tracked library and waits for the
   author's word.
9. The reviewer: a fresh Sonnet agent reads the integrated diff against the eleven rules, the standard and the
   principles, and reports; the integrator checks each finding before acting on it.
10. The report to the author: what changed, what was checked, what was not, what needs him. Then "Commit" is his, and
    the release, `sh scripts/release.sh` after the commit, tags `v0.5.5`.

## Risks

- **The lock's chroma.** An ultramarine pinned at `600` may give gosfuig a light end that is out of gamut or a dark end
  that is muddy. If so, the ramp is read and the roles re-pointed, and the config is not bent to hit a hex.
- **A brand no longer colours the main action.** Every app built with a `theme.brand` changes look: its main buttons
  go ink. It is the ruling; the changelog says it first.
- **Wave 2's lanes meet in the studio.** Each edits only its own elements' markup there; the integrator merges.
- **What a capture cannot show.** Hover, focus, pressed and zoom are the integrator's checks in the browser, and each
  one not made is written down as not made.
