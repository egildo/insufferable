# The order of work

What phase 3 built, once [the decisions](./decisions.md) were ruled. All its waves are built, 0 to 8, from 28 to 31 December 2026. The plans behind each task are in [the elements](./elements/README.md), and the couplings in [what each stylesheet depends on](./elements/dependencies.md).

See [the review before Phase 3](./reviews/5-before-phase-3.md) for additional cases in 3.4, 4.7, 5.1 and 7.1, and the removal recipe. They are repaired, with two more of the same kind in 3.1: each of those tasks ends with a patch of the second round, held by `node specs/006-next-key/probes/before-phase-3.mjs`. The [rulings](../../decisions.md#the-next-key-fifteen-rulings) are already in the archive.

## How a wave runs

The tasks of a wave run side by side, one worker each, each in its own checkout of the same commit or the same reviewed diff. No two of them hold one file, or the two ends of one dependency. The next wave starts when the integrator has **joined** this one.

**Some files belong to the integrator:** `manual.md`, `guide.md`, `specs.md`, `README.md`, `CHANGELOG.md`, `decisions.md`, `dev/index.html`, `dev/demo.html`, `dev/page.css`, `dev/page.js`, `examples/app/index.html`. A worker's commands leave them out, and so they leave out a page of another element that a patch also touches. The join lays their hunks in, one task at a time, then runs `pnpm build`, `pnpm typecheck` and `pnpm test`, and the proof that each plan names. See a case fail on the base and pass on the build, on a copy made for that run alone ([why](./notes/elements/a-shared-copy.md)).

Every command runs from the root of the repository. The patches were made against `cda1976`. In the order below, with every ruling taken as recommended, they all go in, and the build, the type check and the tests pass after each wave (**observed**, on a fresh copy; the hand edits named below were not made). The leads' probes hold in the three engines on the kit with every patch in. A refused ruling leaves its patch out; a later patch may then need `-C1`, or its hunk laid by hand. What a task waits on holds only that part: the rest of the task goes ahead.

**Pilots:** 1.1 and 1.2. The patches in `notes/elements/` that no task names are trials that the families' patches have replaced.

**How big an assignment is,** from [the pilots](./notes/wave-1-handover.md). The builders guessed nothing about the code, since the patches hold it; what they guessed was wording, and how to check. So one builder takes several small tasks of a wave, and a task has a builder of its own only when it has a script or several patches. The strength goes to the checkers: one for a stylesheet, one for each behaviour of a script. A task that asks for words by hand says where they go and what they must hold.

| Wave | Tasks |
| --- | --- |
| 0. Common ground | 0.1 Keys that are not ours; 0.2 The manual's small jobs, and its corrections; 0.3 The frame of our pages; 0.4 The colours an app ends with |
| 1. The pilots | 1.1 Slider; 1.2 Table |
| 2. Native controls, the button, the tree | 2.1 Button; 2.2 Field, choice, segmented, choices; 2.3 Tree; 2.4 Link; 2.5 Kbd; 2.6 Tooltip; 2.7 Avatar; 2.8 Divider; 2.9 Meter and skeleton; 2.10 The starter page |
| 3. What stood on the button, the fields and the tree | 3.1 Shell, splitter and toolbar; 3.2 Properties; 3.3 Icon; 3.4 Combobox; 3.5 Listbox; 3.6 Progress and spinner; 3.7 Count; 3.8 Tag |
| 4. The shared ring, and what stood on the shell and the toolbar | 4.1 `hidden`, and the ring in forced colours; 4.2 Menu and popover; 4.3 Callout, status, toast on paper, log; 4.4 Dialog, then drawer; 4.5 Empty; 4.6 Breadcrumb, pagination, disclosure; 4.7 Calendar |
| 5. Tabs, paper, chips, the toast's buttons | 5.1 Tabs; 5.2 Paper, and long code; 5.3 Card and chips; 5.4 No buttons in a toast |
| 6. What is unavailable | 6.1 Tabs, menu and toolbar reach `aria-disabled` |
| 7. Names, and the last words | 7.1 Names an element makes; 7.2 The contrast tables |
| 8. What is copied, and the close | 8.1 The seventh check |

A task may start before its wave's turn if everything it waits on is joined and it holds no file or dependency of a task in flight. The waves are a safe order, not the only one.

## Wave 0: common ground

> **Built 28 December 2026.** [The handover](./notes/wave-0-handover.md) says what was found on the way. Do not apply these four patches again: the kit has them, with repairs they lack.

The integrator, alone and in this order, before any worker starts. Write the sentence on the oldest browser into `specs.md` ([question](./decisions.md#which-is-the-oldest-browser-the-kit-supports)).

### 0.1 Keys that are not ours

- Plan: [shared: keys](./elements/shared.md#keys-that-are-not-ours)
- Waits on: nothing
- Beside: nothing
- Files: `manual.md`, `src/keys.ts`, `test/keys.test.ts`

```sh
git apply specs/006-next-key/elements/shared-keys.patch
```

Tabs, toolbar, menu, splitter and tree do not compile without it.

### 0.2 The manual's small jobs, and its corrections

- Plan: [shared: small jobs](./elements/shared.md#small-jobs-with-no-element)
- Waits on: nothing. [A control before it can act](./decisions.md#may-a-control-show-before-it-can-act) is ruled, and [the letter test](./decisions.md#three-small-ones-from-the-essay-and-the-map) stands unless you object
- Beside: nothing
- Files: `manual.md`, `package.json`

```sh
git apply specs/006-next-key/elements/shared-manual.patch
```

Add by hand the letter-test line, which no patch has.

### 0.3 The frame of our pages

- Plan: [shared: the frame](./elements/shared.md#the-frame-of-our-pages)
- Waits on: nothing
- Beside: nothing
- Files: `dev/page.js`, `specs.md`

```sh
git apply specs/006-next-key/elements/shared-frame.patch
```

### 0.4 The colours an app ends with

- Plan: [the theme contract](./theme.md)
- Waits on: nothing. [A colour of the app's that breaks a pair](./decisions.md#what-happens-when-an-apps-own-colour-breaks-a-pair) and [a pale brand's tint](./decisions.md#may-a-pale-brands-tint-go-one-step-darker) are ruled
- Beside: nothing
- Files: `guide.md`, `manual.md`, `scripts/check.mjs`, `scripts/config.mjs`, `scripts/theme.mjs`, `specs.md`, `src/color.ts`, `test/config.test.ts`, `test/theme.test.ts`

```sh
git apply specs/006-next-key/elements/theme-measured.patch
```

It comes last in this wave, so that every worker below starts from a list of pairs that is settled. A worker who puts a colour on a new ground adds the pair to `src/color.ts` and says so in the report: that file is the integrator's.

## Wave 1: the pilots

> **Built 28 December 2026.** [The handover](./notes/wave-1-handover.md) says what was found on the way. Do not apply these patches again: the kit has them, with repairs they lack.

One native control and one composite. Build, review and integrate both, then adjust the size of the assignments if a worker had to guess. [The older plan](../../docs/next/3-refactor.md#proposed-order) names the long button and table membership. Those two are ends of one dependency (the button's sheet leaves out the sort buttons), so the slider stands in for the button: it needs no ruling, and the shared ring waits for it.

### 1.1 Slider (pilot, native)

- Plan: [values: slider](./elements/values.md#slider)
- Waits on: nothing
- Beside: the other tasks of wave 1
- Files: `dev/slider.html`, `src/components/slider.css`, `src/components/slider.md`, `tokens/slider.tokens.json`

```sh
git apply --include='*slider*' specs/006-next-key/elements/values.patch
```

Leave `field.css` and the drawing alone.

### 1.2 Table (pilot, composite)

- Plan: [records: table](./elements/records.md#table)
- Waits on: nothing; ruled, [Select all](./decisions.md#what-does-select-all-take), [the row's name](./decisions.md#should-a-rows-own-name-look-like-the-cells-beside-it) (after [the sketch](./sketches/table.html)), [the grid](./decisions.md#do-you-confirm-the-tables-grid-as-built)
- Beside: the other tasks of wave 1
- Files: `dev/table.html`, `src/components/table.css`, `src/components/table.md`, `src/components/table.ts`, `src/components/tablecell.component.kdl`, `tokens/table.tokens.json`

```sh
git apply specs/006-next-key/elements/records-table-membership.patch
git apply specs/006-next-key/elements/records-table-sorting.patch
git apply specs/006-next-key/elements/records-table-grid.patch
git apply specs/006-next-key/elements/records-table-headings.patch
```

At the join, change the manual's “All, and none”: the table then passes over a row marked `hidden`, where today it takes its box too.

Each patch may be refused alone; the sorting's and the grid's build whatever is ruled. Add by hand two sentences in `table.md`, on `aria-rowindex` and on a held Enter ([the gaps](./elements/README.md#gaps-and-their-owners)), and the sample for fields in a table that the manual's small jobs leave to it.

## Wave 2: native controls, the button, the tree

> **Built 28 December 2026.** [The handover](./notes/wave-2-handover.md) says what was found on the way. Do not apply these patches again: the kit has them, with repairs they lack.

### 2.1 Button

- Plan: [actions: button](./elements/actions.md#button)
- Waits on: nothing; the second patch is ruled, [the system grey](./decisions.md#may-a-state-that-loses-its-colour-be-shown-with-a-dash-or-a-system-grey)
- Beside: the other tasks of wave 2
- Files: `dev/button.html`, `dev/shadow.html`, `specs/002-token-refinement/contracts/rules.md`, `src/components/button.css`, `src/components/button.md`, `test/build.test.ts`, `test/rules.test.ts`
- Join, files: `README.md`, `manual.md`, `specs.md`

```sh
git apply --exclude=README.md --exclude=manual.md specs/006-next-key/notes/elements/button.patch
git apply --exclude=specs.md specs/006-next-key/notes/elements/button-unavailable.patch
```

At the join:

```sh
git apply --include=README.md --include=manual.md specs/006-next-key/notes/elements/button.patch
git apply --include=specs.md specs/006-next-key/notes/elements/button-unavailable.patch
```

Then the recipe *Did it take?* is stale in one line.

### 2.2 Field, choice, segmented, choices

- Plan: [answers](./elements/answers.md)
- Waits on: nothing (the dashed ring is in 4.1). Until the listbox (3.5) was in, Safari cut a list's long chosen option, so there was to be no release between the two
- Beside: the other tasks of wave 2
- Files: `dev/choice.html`, `dev/choices.html`, `dev/field.html`, `dev/segmented.html`, `src/components/choice.css`, `src/components/choice.md`, `src/components/choicerow.component.kdl`, `src/components/choices.css`, `src/components/choices.md`, `src/components/field.css`, `src/components/field.md`, `src/components/segmented.css`, `src/components/segmented.md`, `tokens/choice.tokens.json`, `tokens/choices.tokens.json`
- Join, files: `dev/demo.html`, `examples/app/index.html`, `manual.md`, `specs.md`

```sh
git apply --exclude=dev/demo.html --exclude=examples/app/index.html --exclude=manual.md --exclude=specs.md specs/006-next-key/elements/answers.patch
```

At the join:

```sh
git apply --include=dev/demo.html --include=examples/app/index.html --include=manual.md --include=specs.md specs/006-next-key/elements/answers.patch
```

One worker: their sheets stand on one another.

### 2.3 Tree

- Plan: [panes: tree](./elements/panes.md#tree)
- Waits on: nothing
- Beside: the other tasks of wave 2
- Files: `dev/tree.html`, `src/components/tree.css`, `src/components/tree.md`, `src/components/tree.ts`, `src/keys.ts`, `test/keys.test.ts`

```sh
git apply --include='*tree*' --include='*keys*' specs/006-next-key/elements/panes-ready.patch
```

Holds `src/keys.ts` for this wave. Add by hand the two sentences that [the gaps](./elements/README.md#gaps-and-their-owners) ask of `tree.md`.

### 2.4 Link

- Plan: [actions: link](./elements/actions.md#link)
- Waits on: nothing; ruled, [the current link](./decisions.md#does-the-kit-draw-the-current-link)
- Beside: the other tasks of wave 2
- Files: `dev/link.html`, `src/components/link.css`, `src/components/link.md`, `tokens/link.tokens.json`

```sh
git apply specs/006-next-key/notes/elements/link.patch
```

### 2.5 Kbd

- Plan: [actions: kbd](./elements/actions.md#kbd)
- Waits on: nothing
- Beside: the other tasks of wave 2
- Files: `dev/kbd.html`, `src/components/kbd.md`

```sh
git apply specs/006-next-key/notes/elements/kbd.patch
```

Words only.

### 2.6 Tooltip

- Plan: [overlays: tooltip](./elements/overlays.md#tooltip)
- Waits on: nothing
- Beside: the other tasks of wave 2
- Files: `dev/tooltip.html`, `src/components/tooltip.css`, `src/components/tooltip.md`, `src/components/tooltip.ts`

```sh
git apply specs/006-next-key/elements/overlays-tooltip.patch
```

### 2.7 Avatar

- Plan: [marks: avatar](./elements/marks.md#avatar)
- Waits on: nothing
- Beside: the other tasks of wave 2
- Files: `dev/avatar.html`, `src/components/avatar.css`, `src/components/avatar.md`
- Join, files: `dev/index.html`, `manual.md`

```sh
git apply --include='*avatar*' --exclude=dev/index.html --exclude=manual.md specs/006-next-key/elements/marks.patch
```

At the join:

```sh
git apply --include=dev/index.html --include=manual.md specs/006-next-key/elements/marks.patch
```

Words only.

### 2.8 Divider

- Plan: [marks: divider](./elements/marks.md#divider)
- Waits on: nothing
- Beside: the other tasks of wave 2
- Files: `dev/divider.html`, `src/components/divider.css`, `src/components/divider.md`, `tokens/divider.tokens.json`
- Join, files: `dev/demo.html`, `examples/app/index.html`

```sh
git apply --include='*divider*' --exclude=dev/demo.html --exclude=examples/app/index.html specs/006-next-key/elements/marks.patch
```

At the join:

```sh
git apply --include=dev/demo.html --include=examples/app/index.html specs/006-next-key/elements/marks.patch
```

Removes two custom properties.

### 2.9 Meter and skeleton

- Plan: [waiting](./elements/waiting.md)
- Waits on: nothing
- Beside: the other tasks of wave 2
- Files: `dev/skeleton.html`, `src/components/meter.css`, `src/components/meter.md`, `src/components/skeleton.css`, `src/components/skeleton.md`

```sh
git apply --include='*meter*' --include='*skeleton*' specs/006-next-key/elements/waiting.patch
```

### 2.10 The starter page

- Plan: [shared: starter](./elements/shared.md#the-starter)
- Waits on: nothing
- Beside: the other tasks of wave 2
- Files: `scripts/init.mjs`, `test/init.test.ts`

```sh
git apply specs/006-next-key/elements/shared-starter.patch
```

## Wave 3: what stood on the button, the fields and the tree

> **Built 28 December 2026.** [The handover](./notes/wave-3-handover.md) says what was found on the way. Do not apply these patches again: the kit has them, with repairs they lack.

### 3.1 Shell, splitter and toolbar

- Plan: [panes: shell](./elements/panes.md#shell), [overlays: toolbar](./elements/overlays.md#toolbar)
- Waits on: nothing; `panes-focus.patch` is ruled, [the held pane](./decisions.md#may-the-pane-you-are-typing-in-stay-open-when-the-window-narrows)
- Beside: the other tasks of wave 3
- Files: `dev/shell.html`, `dev/studio.html`, `dev/toolbar.html`, `src/components/shell.css`, `src/components/shell.md`, `src/components/shell.ts`, `src/components/splitter.md`, `src/components/splitter.ts`, `src/components/toolbar.md`, `src/components/toolbar.ts`

```sh
git apply --include='*shell*' --include='*splitter*' --include='dev/studio.html' specs/006-next-key/elements/panes-ready.patch
git apply specs/006-next-key/elements/panes-focus.patch
git apply specs/006-next-key/elements/overlays-toolbar.patch
git apply specs/006-next-key/elements/panes-late.patch
```

One job: Escape in a narrow pane passes through shell and toolbar. Add by hand the splitter's `#sync()` before it sends `input`. If the ruling is no, `shell.md` says that the app saves what is half typed.

### 3.2 Properties

- Plan: [panes: properties](./elements/panes.md#properties)
- Waits on: nothing
- Beside: the other tasks of wave 3
- Files: `dev/properties.html`, `src/components/properties.css`, `src/components/properties.md`
- Join, files: `dev/page.js`

```sh
git apply --include='*properties*' --exclude=dev/page.js specs/006-next-key/elements/panes-ready.patch
```

At the join:

```sh
git apply --include=dev/page.js specs/006-next-key/elements/panes-ready.patch
```

Must be in before 4.1.

### 3.3 Icon

- Plan: [actions: icon](./elements/actions.md#icon)
- Waits on: nothing; [an icon off the grid](./decisions.md#choices-that-stand-unless-you-object), which stands unless you object
- Beside: the other tasks of wave 3
- Files: `contracts/config.schema.json`, `scripts/build.mjs`, `scripts/config.mjs`, `scripts/icons.mjs`, `src/components/icon.md`, `src/components/icon.ts`, `test/build.test.ts`, `test/config.test.ts`, `test/icons.test.ts`
- Join, files: `guide.md`, `specs.md`

```sh
git apply --exclude=guide.md --exclude=specs.md specs/006-next-key/notes/elements/icon.patch
```

At the join:

```sh
git apply --include=guide.md --include=specs.md specs/006-next-key/notes/elements/icon.patch
```

### 3.4 Combobox

- Plan: [values: combobox](./elements/values.md#combobox)
- Waits on: nothing; `values-escape.patch` is ruled, [Escape](./decisions.md#does-escape-empty-the-combobox)
- Beside: the other tasks of wave 3
- Files: `dev/combobox.html`, `src/components/combobox.css`, `src/components/combobox.md`, `src/components/combobox.ts`, `src/keys.ts`, `test/keys.test.ts`, `tokens/combobox.tokens.json`
- Join, files: `dev/index.html`

```sh
git apply --include='*combobox*' --include='src/keys.ts' --include='test/keys.test.ts' --exclude=dev/index.html specs/006-next-key/elements/values.patch
git apply specs/006-next-key/elements/values-escape.patch
git apply specs/006-next-key/elements/values-reached.patch
```

At the join:

```sh
git apply --include=dev/index.html specs/006-next-key/elements/values.patch
```

Holds `src/keys.ts` for this wave.

### 3.5 Listbox

- Plan: [values: listbox](./elements/values.md#listbox)
- Waits on: nothing
- Beside: the other tasks of wave 3
- Files: `dev/listbox.html`, `src/components/listbox.css`, `src/components/listbox.md`

```sh
git apply --include='*listbox*' specs/006-next-key/elements/values.patch
```

### 3.6 Progress and spinner

- Plan: [waiting](./elements/waiting.md)
- Waits on: nothing
- Beside: the other tasks of wave 3
- Files: `dev/progress.html`, `src/components/progress.css`, `src/components/progress.md`, `src/components/spinner.md`
- Join, files: `dev/index.html`

```sh
git apply --include='*progress*' --include='*spinner*' --exclude=dev/index.html specs/006-next-key/elements/waiting.patch
```

At the join:

```sh
git apply --include=dev/index.html specs/006-next-key/elements/waiting.patch
```

The button's busy ring borrows from this sheet: check a busy button too.

### 3.7 Count

- Plan: [marks: count](./elements/marks.md#count)
- Waits on: nothing
- Beside: the other tasks of wave 3
- Files: `dev/count.html`, `src/components/count.css`, `src/components/count.md`, `tokens/count.tokens.json`
- Join, files: `guide.md`, `specs.md`

```sh
git apply --include='*count*' --exclude=guide.md --exclude=specs.md specs/006-next-key/elements/marks.patch
```

At the join:

```sh
git apply --include=guide.md --include=specs.md specs/006-next-key/elements/marks.patch
```

### 3.8 Tag

- Plan: [marks: tag](./elements/marks.md#tag)
- Waits on: nothing
- Beside: the other tasks of wave 3
- Files: `dev/tag.html`, `src/components/tag.css`, `src/components/tag.md`

```sh
git apply --include='*tag*' specs/006-next-key/elements/marks.patch
```

Words only.

## Wave 4: the shared ring, and what stood on the shell and the toolbar

> **Built 29 December 2026.** [The handover](./notes/wave-4-handover.md) says what was found on the way. Do not apply these patches again: the kit has them, with repairs they lack.

### 4.1 `hidden`, and the ring in forced colours

- Plan: [shared: hidden](./elements/shared.md#hidden), [the ring](./elements/shared.md#the-focus-ring-in-forced-colours)
- Waits on: nothing; the dashed rule is ruled, [a dash](./decisions.md#may-a-state-that-loses-its-colour-be-shown-with-a-dash-or-a-system-grey)
- Beside: the other tasks of wave 4
- Files: `src/index.css`, `src/last.css`, `test/build.test.ts`
- Join, files: `manual.md`, `specs.md`

```sh
git apply --exclude=manual.md --exclude=specs.md specs/006-next-key/elements/shared-last.patch
```

At the join:

```sh
git apply --include=manual.md --include=specs.md specs/006-next-key/elements/shared-last.patch
```

After the slider (1.1) and properties (3.2). The dashed rule is written in [shared](./elements/shared.md#a-refused-control-in-that-mode), in no patch. It reaches every sheet: run all the forced-colours probes.

### 4.2 Menu and popover

- Plan: [overlays: menu](./elements/overlays.md#menu), [popover](./elements/overlays.md#popover)
- Waits on: nothing
- Beside: the other tasks of wave 4
- Files: `dev/menu.html`, `dev/popover.html`, `src/components/menu.css`, `src/components/menu.md`, `src/components/menu.ts`, `src/components/popover.css`, `src/components/popover.md`
- Join, files: `manual.md`

```sh
git apply specs/006-next-key/elements/overlays-menu.patch
git apply -C1 --exclude=manual.md specs/006-next-key/elements/overlays-popover.patch
```

At the join:

```sh
git apply -C1 --include=manual.md specs/006-next-key/elements/overlays-popover.patch
```

`-C1` asks for one line of context: the neighbouring paragraph of the manual moved.

### 4.3 Callout, status, toast on paper, log

- Plan: [news](./elements/news.md)
- Waits on: nothing; [whether a refusal interrupts](./decisions.md#does-the-refusal-of-your-own-press-interrupt) changes no patch
- Beside: the other tasks of wave 4
- Files: `dev/callout.html`, `dev/log.html`, `dev/status.html`, `src/components/callout.md`, `src/components/log.css`, `src/components/log.md`, `src/components/status.css`, `src/components/status.md`, `src/components/toast.css`, `src/components/toast.md`
- Join, files: `dev/index.html`, `dev/page.css`, `guide.md`, `manual.md`, `specs.md`

```sh
git apply --exclude=dev/index.html --exclude=dev/page.css --exclude=guide.md --exclude=manual.md --exclude=specs.md specs/006-next-key/elements/news.patch
```

At the join:

```sh
git apply --include=dev/index.html --include=dev/page.css --include=manual.md --include=specs.md specs/006-next-key/elements/news.patch
```

`guide.md`: merge the sentence by hand, because the count (3.7) rewrote the same line.

### 4.4 Dialog, then drawer

- Plan: [overlays: dialog](./elements/overlays.md#dialog), [drawer](./elements/overlays.md#drawer)
- Waits on: nothing to begin. [The new question](./decisions.md#choices-that-stand-unless-you-object) stands unless he objects, and an Arabic reader sees its Arabic before a release
- Beside: the other tasks of wave 4
- Files: `dev/dialog.html`, `dev/drawer.html`, `src/components/dialog.component.kdl`, `src/components/dialog.css`, `src/components/dialog.md`, `src/components/drawer.md`, `tokens/drawer.tokens.json`
- Join, files: `dev/button.html`, `dev/demo.html`, `dev/index.html`, `examples/app/index.html`, `manual.md`

```sh
git apply --exclude=dev/button.html --exclude=dev/demo.html --exclude=dev/index.html --exclude=examples/app/index.html specs/006-next-key/elements/overlays-dialog.patch
git apply --exclude=manual.md specs/006-next-key/elements/overlays-drawer.patch
```

At the join:

```sh
git apply --include=dev/button.html --include=dev/demo.html --include=dev/index.html --include=examples/app/index.html specs/006-next-key/elements/overlays-dialog.patch
git apply --include=manual.md specs/006-next-key/elements/overlays-drawer.patch
```

Add by hand the heading-level sentence in `dialog.md`.

### 4.5 Empty

- Plan: [records: empty](./elements/records.md#empty)
- Waits on: nothing
- Beside: the other tasks of wave 4
- Files: `dev/empty.html`, `src/components/empty.css`, `src/components/empty.md`

```sh
git apply specs/006-next-key/elements/records-empty.patch
```

### 4.6 Breadcrumb, pagination, disclosure

- Plan: [places](./elements/places.md)
- Waits on: nothing; `places-paper.patch` is ruled, [a fold on paper](./decisions.md#does-a-closed-fold-open-on-paper)
- Beside: the other tasks of wave 4
- Files: `dev/breadcrumb.html`, `dev/pagination.html`, `src/components/breadcrumb.md`, `src/components/disclosure.css`, `src/components/disclosure.md`, `src/components/pagination.css`, `src/components/pagination.md`, `tokens/pagination.tokens.json`
- Join, files: `dev/index.html`

```sh
git apply --include='*breadcrumb*' --include='*pagination*' --include='*disclosure*' --exclude=dev/index.html specs/006-next-key/notes/elements/places-ready.patch
git apply specs/006-next-key/notes/elements/places-paper.patch
```

At the join:

```sh
git apply --include=dev/index.html specs/006-next-key/notes/elements/places-ready.patch
```

### 4.7 Calendar

- Plan: [values: calendar](./elements/values.md#calendar)
- Waits on: nothing; [the date field](./decisions.md#should-the-calendar-begin-as-a-date-field) only adds a sentence to `specs.md`
- Beside: the other tasks of wave 4
- Files: `dev/calendar.html`, `src/components/calendar.css`, `src/components/calendar.md`, `src/components/calendar.ts`, `tokens/calendar.tokens.json`

```sh
git apply --include='*calendar*' specs/006-next-key/elements/values.patch
```

Last of the values: no tool uses it.

## Wave 5: tabs, paper, chips, the toast's buttons

> **Built 29 December 2026.** [The handover](./notes/wave-5-handover.md) says what was found on the way. Do not apply these patches again: the kit has them, with repairs they lack.

### 5.1 Tabs

- Plan: [places: tabs](./elements/places.md#tabs-keys-forms-and-names)
- Waits on: nothing
- Beside: the other tasks of wave 5
- Files: `src/components/tabs.css`, `src/components/tabs.md`, `src/components/tabs.ts`

```sh
git apply --include='*tabs*' specs/006-next-key/notes/elements/places-ready.patch
git apply specs/006-next-key/elements/places-held.patch
```

After 0.1 and 4.1. The patch writes a panel's `hidden` only when it changes; [without that](./probes/sweep-tabs.mjs) a panel inside the strip freezes the page.

### 5.2 Paper, and long code

- Plan: [shared: paper](./elements/shared.md#paper), [long code](./elements/shared.md#long-code-on-the-screen)
- Waits on: nothing; the screen rule is ruled, [it folds](./decisions.md#does-a-long-line-of-code-fold-or-scroll-on-the-screen)
- Beside: the other tasks of wave 5
- Files: `src/base.css`
- Join, files: `manual.md`

```sh
git apply --exclude=manual.md specs/006-next-key/elements/shared-paper.patch
```

At the join:

```sh
git apply --include=manual.md specs/006-next-key/elements/shared-paper.patch
```

After 4.1. The screen rule is in no patch: move the two `pre` declarations out of the print block, and give `dev/page.css` `white-space: pre`.

### 5.3 Card and chips

- Plan: [records: card](./elements/records.md#card), [chips](./elements/records.md#chips)
- Waits on: nothing
- Beside: the other tasks of wave 5
- Files: `dev/card.html`, `dev/chips.html`, `src/components/card.css`, `src/components/card.md`, `src/components/chips.css`, `src/components/chips.md`
- Join, files: `dev/demo.html`, `dev/index.html`, `dev/shell.html`, `dev/studio.html`, `examples/app/index.html`, `manual.md`

```sh
git apply specs/006-next-key/elements/records-card.patch
git apply --exclude=dev/demo.html --exclude=dev/index.html --exclude=dev/shell.html --exclude=dev/studio.html --exclude=examples/app/index.html --exclude=manual.md specs/006-next-key/elements/records-chips.patch
```

At the join:

```sh
git apply --include=dev/demo.html --include=dev/index.html --include=dev/shell.html --include=dev/studio.html --include=examples/app/index.html --include=manual.md specs/006-next-key/elements/records-chips.patch
```

Add by hand the heading-level sentence in `card.md`.

### 5.4 No buttons in a toast

- Plan: [news: toast](./elements/news.md#toast-with-nothing-to-press)
- Waits on: nothing; ruled, [no Undo and no failure in a toast](./decisions.md#may-an-undo-or-a-failure-be-in-a-toast)
- Beside: the other tasks of wave 5
- Files: `dev/callout.html`, `dev/toast.html`, `src/commands.ts`, `src/components/callout.md`, `src/components/toast.css`, `src/components/toast.md`
- Join, files: `dev/index.html`, `manual.md`, `specs.md`

```sh
git apply --exclude=dev/index.html --exclude=manual.md --exclude=specs.md specs/006-next-key/elements/news-toast.patch
```

At the join:

```sh
git apply --include=dev/index.html --include=manual.md --include=specs.md specs/006-next-key/elements/news-toast.patch
```

After 4.3. The two apps move their messages in their own sessions.

## Wave 6: what is unavailable

### 6.1 Tabs, menu and toolbar reach `aria-disabled`

- Plan: [overlays](./elements/overlays.md#menu-and-toolbar-what-is-unavailable), [places](./elements/places.md#tabs-one-that-is-unavailable)
- Waits on: nothing; ruled, [the arrows reach it](./decisions.md#can-the-arrows-reach-what-is-not-available)
- Beside: nothing
- Files: `dev/menu.html`, `src/components/menu.css`, `src/components/menu.md`, `src/components/menu.ts`, `src/components/tabs.md`, `src/components/tabs.ts`, `src/components/toolbar.md`, `src/components/toolbar.ts`, `tokens/menu.tokens.json`

```sh
git apply specs/006-next-key/notes/elements/places-reach.patch
git apply specs/006-next-key/elements/overlays-reach.patch
```

One worker for all three, or they will differ. Skipped whole if the answer is no. Then the recipe *What else?* drops its `stopPropagation`.

## Wave 7: names

The integrator, on the joined tree.

### 7.1 Names an element makes

- Plan: [shared: names](./elements/shared.md#names-an-element-makes)
- Waits on: nothing
- Beside: nothing
- Files: `specs.md`, `src/components/calendar.ts`, `src/components/combobox.ts`, `src/components/menu.md`, `src/components/menu.ts`, `src/components/table.ts`, `src/components/tabs.md`, `src/components/tabs.ts`, `src/components/toolbar.ts`, `src/components/tree.ts`, `src/elements.ts`

```sh
git apply -C1 specs/006-next-key/elements/shared-names.patch
git apply -C1 specs/006-next-key/elements/shared-names-made.patch
```

After every module. No module keeps a count of its own.

### 7.2 The contrast tables

- Plan: [the theme contract](./theme.md#the-patch)
- Waits on: 0.4
- Beside: 7.1, but not in one checkout: both hold `menu.md`
- Files: `src/components/button.md`, `src/components/listbox.md`, `src/components/menu.md`, `src/components/segmented.md`

```sh
git apply specs/006-next-key/elements/theme-words.patch
```

Without 0.4, take only the three figures of `menu.md`.

## Wave 8: what is copied, and the close

> **Built 31 December 2026.** [The handover](./notes/wave-8-handover.md) says what was found on the way. Do not apply this patch again: the kit has it. The FigCraft library was not synced: that waits for the author.

The integrator, last of all. Then, by hand: `CHANGELOG.md`, one line for each change (each plan gives its words); `pnpm figcraft`, once; the sentences that no patch has, the manual's four among them, and the stale recipes ([the gaps](./elements/README.md#gaps-and-their-owners)); and a fresh reader over the whole diff, who starts from the tasks and the running kit.

### 8.1 The seventh check

- Plan: [shared: the standard](./elements/shared.md#the-standard-and-its-tests)
- Waits on: nothing
- Beside: nothing
- Files: `dev/button.html`, `dev/demo.html`, `dev/index.html`, `dev/kbd.html`, `dev/status.html`, `dev/studio.html`, `examples/app/index.html`, `src/components/toast.md`, `test/standard.test.ts`

```sh
git apply --reject -C1 specs/006-next-key/elements/shared-standard.patch
```

If 5.4 landed, two hunks are refused and left in `.rej` files: they type buttons that 5.4 removed. Delete those files. What the check still names is mended here. By hand, “Six tests hold the standard” in the kit's `specs.md` becomes seven, with this one's line.

## Checking the waves

This reads the page above and fails if two tasks of a wave hold one file, or the two ends of a dependency. The pairs are those of [the dependencies](./elements/dependencies.md). A sheet belongs to a task if the task holds a file of its name. Run it after moving a task.

```sh
node - specs/006-next-key/tasks.md <<'EOF'
const pairs = 'breadcrumb-icon breadcrumb-link pagination-link pagination-button button-progress button-spinner button-count button-tabs button-menu button-table button-calendar button-chips button-dialog button-drawer button-empty button-shell button-toolbar button-properties progress-spinner calendar-table callout-properties callout-toast choice-choices choice-segmented choice-table choice-properties choice-field field-choices field-segmented field-combobox field-listbox field-properties count-choices count-tree count-table dialog-drawer dialog-table divider-menu icon-table icon-tree icon-calendar kbd-menu log-status status-shell shell-toolbar shell-splitter menu-toolbar tag-tree'.split(' ').map((p) => p.split('-'))
const sheet = (f) => f.match(/^(?:src\/components\/([a-z]+)\.|tokens\/([a-z]+)\.tokens|dev\/([a-z]+)\.html)/)?.slice(1).find(Boolean)
let bad = 0, n = 0
for (const wave of require('node:fs').readFileSync(process.argv[2], 'utf8').split(/^## Wave /m).slice(1)) {
  if (/^[078]:/.test(wave)) continue // the integrator's own waves run one task at a time
  const tasks = wave.split(/^## /m)[0].split(/^### /m).slice(1).map((t) => {
    const files = [...t.match(/^- Files: (.*)$/m)[1].matchAll(/`([^`]+)`/g)].map((m) => m[1])
    return { id: t.split(' ')[0], files, sheets: new Set(files.map(sheet)) }
  })
  tasks.forEach((a, i) => tasks.slice(i + 1).forEach((b) => {
    n++
    const file = a.files.filter((f) => b.files.includes(f))
    const tie = pairs.filter(([x, y]) => (a.sheets.has(x) && b.sheets.has(y)) || (a.sheets.has(y) && b.sheets.has(x)))
    if (file.length || tie.length) { bad++; console.log(a.id, b.id, file.join(' '), tie.join(' ')) }
  }))
}
console.log(`${n} pairs of tasks, ${bad} that collide`)
process.exitCode = bad ? 1 : 0
EOF
```
