# Handed over: panes

What the Opus lead of this family left on 27 December, when Sonnet agents took over. Taken from the log of the run, not written from memory.

## What was received

- **The plan**, [`panes.md`](../../elements/panes.md), by an Opus lead, finished at 12:24.
- **Scouts** (Sonnet) reported on properties, shell, shell-room, splitter, tree, tree-rows.
- **Patches:** [`panes-focus.patch`](../../elements/panes-focus.patch), [`panes-ready.patch`](../../elements/panes-ready.patch).
- **Trial 1** (Sonnet): finished, [note](./panes-tried-1.md).
- **Trial 2** (Sonnet): finished, [note](./panes-tried-2.md).
- **A correction begun:** an Opus lead was correcting the plan from the trials, and was stopped at 13:28. The plan and its patches may already hold part of that, and may disagree with each other or with the table below.

The lead's own summary:

> The plans for the panes family are written in /Volumes/dev/Codeberg/insufferable/specs/006-next-key/elements/panes.md. Shell, splitter, tree and properties are each a change, ready to build. One further shell plan, the pane that holds the focus, waits on the author.
> 
> The edits are in two patches against cda1976, beside the plan: panes-ready.patch and panes-focus.patch. The ready patch divides by file into three pieces of work: shell with splitter, tree, properties. It needs the shared function `notOurs` first and does not compile without it.
> 
> Sketches: /Volumes/dev/Codeberg/insufferable/specs/006-next-key/sketches/shell.html (needs a server), splitter.html and properties.html. The tree has nothing to look at, so it has none.
> 
> Observed: the patches were applied to a fresh copy made with mktemp. It built, passed the type check, and passed its 108 tests. With the ready patch, every line of the lead probe for the ready parts held (158 lines) in Playwright's Chromium 153, Firefox 155 and WebKit 26.6. With the focus patch and the overlays family's toolbar and menu patches added, the four parts run (focus, shell, keys, pages) held. On today's kit the same probe fails wherever the plan names a fault, and its controls hold.
> 
> Not tried: installed Safari, a real contrast theme, a screen reader, a finger, and the two consumer apps, whose source was only read.
> 
> Beyond the literal file list I wrote the two patches and the probe /Volumes/dev/Codeberg/insufferable/specs/006-next-key/probes/element-panes-lead.mjs, as other families did. Nothing outside specs/006-next-key was changed.

| Element | Disposition | The change, or the reason | Waits on |
| --- | --- | --- | --- |
| shell | change | Put main.pane inside :where() in the overlay rule, let the dock scroll, count the button's aria-expanded when deciding which panes were open, and keep the states in a field. Document one line, --ins-size-shell-narrow: 74rem, for pages with a pane at each side. Give Close Styles in dev/studio.html its command, and complete shell.md. | Same worker as the splitter, since they share shell.css and dev/shell.html |
| shell, the pane that holds the focus | waiting | The pane that holds the focus opens over the main pane at once with the caret in place, and its dock button takes the focus when it closes. A focused splitter hands the focus to the same button. The other panes close as ruled. | The author's ruling; The ready part of the shell |
| splitter | change | Send change only when the value differs from where the drag began, ask notOurs first, draw the grip as a border in forced colours, and document two page-written buttons, Narrower and Wider. | notOurs in src/keys.ts, from the shared plan; The shared focus-ring rule for forced colours must name insufferable-splitter:focus-visible |
| tree | change | Space chooses as Enter does unless it continues a name being typed. Arrows, Home and End never scroll the page. Row ids are passed over while taken, hidden rows are skipped, controls in a row keep their click, and the chevron has an empty text alternative. | notOurs in src/keys.ts, from the shared plan |
| properties | change | A paragraph after the reset takes its own line under the value, a label that comes first stands in the names' column, long names break, and the mark becomes the platform's checkbox in forced colours. The page's Take theirs no longer throws or drops other descriptions. | The mark must be built before, or together with, the shared rule that removes clear outlines in forced colours |

Left for the author:

- When the window narrows, may the pane you are typing in stay open, lying over the document? I recommend yes. It amends your ruling of 30 October, and the other panes would still close. The last pair in sketches/shell.html shows it.
- In the tree, a space typed within half a second of a letter continues the name you are typing, and any other space chooses the row. Half a second is the time the letters already had. Say so if it feels wrong in use.
- To try in your installed Safari before anything is mended: does dragging a splitter also select the text beside it? It does in the test's WebKit, and the one cure that worked there costs the splitter its focus.
- Practical-pig stops every single character before it reaches its trees, so Space will not choose there until its own script lets the space through. That is one condition in that app.
- Not tried: a screen reader, a real Windows contrast theme, a finger, and your two apps, whose source was only read.

Handed to other families:

- notOurs in src/keys.ts: the splitter and the tree need it, as the tabs, menu and toolbar do. The shared plan owns its text and its test. panes-ready.patch does not contain it and does not compile without it.
- The shared focus-ring rule for forced colours must name insufferable-splitter:focus-visible, whose outline is none, and the tree's focused row, [role=treeitem]:focus-visible > span. The property mark must be repaired before that rule or with it, because the clear outline is all that shows of the mark there today.
- Ids made from a position: tree and tabs should use one way, counting up and passing over while the id is taken. The tree's #freeId follows the wording in the places plan. If a shared helper is written, both should use it.
- The toolbar raises an error when a pane opened by its button closes on Escape with the focus inside. With overlays-toolbar.patch applied the error was gone in all three engines, together with the focus plan.
- recipes/whose-value.md needs correcting. Its rule div.property > small would drop practical-pig's units, which are a small beside the value, to the next line. The words should be a p holding a small. Its remark that Take theirs does nothing with two ids is cured in dev/properties.html by this plan.
- decisions.md, The tree, says a parent's name takes in its children's words. That was not found in Chromium. Keep aria-labelledby anyway.
- Focus after Take theirs belongs to the callout's plan. dev/properties.html still puts it on the field.
- The table's sort marks are glyphs written in CSS and may need the same empty text alternative as the tree's chevron. Not checked.
- src/keys.ts and test/keys.test.ts are touched by several families' patches (panes, records, values), so the integrator should apply those in turn and expect small conflicts.
- A stray folder named undefined, holding about 200 screenshots of dashed buttons from 07:18 on 27 December, stands untracked at the repository root. It is not mine and I left it alone. Whoever ran that button probe should remove it before a commit.

## What was done with it

Checked on 27 December against the two trials, which had already tried the patches as received. Only the corrections were tried anew, before and after, in [`tried-panes.mjs`](../../probes/tried-panes.mjs): all lines hold in the three engines, forced colours in Chromium and Firefox. The patches in [`panes.md`](../../elements/panes.md) are rewritten, apply to `cda1976`, and build with 109 tests passing. The lead probe holds on them.

- **Shell:** corrected. Only the dock's button says whether a pane was closed, since a second button in the document could close an open pane for good. The `CHANGELOG` line now says the dock scrolls where the shell has a height.
- **Shell, the pane that holds the focus:** corrected, and still waiting on the author. The first measurement no longer holds a pane, or `autofocus` opened it over a narrow page at load. The plan now names the `beforetoggle` listener and the rewrite of `aria-expanded`.
- **Splitter:** kept as received. The plan now notes the drag out of the window in Playwright's Firefox, unknown in an installed one.
- **Tree:** kept as received. The words now say that a link or a `label` in a row also keeps its click.
- **Properties:** corrected. Breaking long names is downgraded from the kit to the document, because it squeezed short names in a narrow pane. The plan now says the mended mark needs the shared ring's rule. The lead probe's long-name line is rewritten to match.

## The last sweep, 27 December 2026

- The plan left the focus after *Take theirs* to the callout's plan, which has since settled it. The plan now says how, and that the field's description reads the notice's buttons too.
- Three facts stood only here or in the notes: a tree before its script and in a form, a tag inside a wrapper, and the second grey under a yellow brand. They are in [the gaps](../../elements/README.md#gaps-and-their-owners). The tree's space is among the choices the author is shown.
- `probes/names-tmp.mjs`, a working file for the long names that no page linked to, is gone. [`tried-panes-names.mjs`](../../probes/tried-panes-names.mjs) covers its matter.
