# insufferable: token and stylesheet measurement, 2026-12-18

Repository `/Volumes/dev/Codeberg/insufferable` at 0.2.0, read only: no tracked file changed, nothing committed. `dist/insufferable.css` is newer than every token file and stylesheet, so it was read as built and `pnpm build` was not run. Scripts and this report are in `/private/tmp/claude-501/s/600579846964/scratchpad/audit.wTKlMz/` (the report is `report.md`; each section is rebuilt by `node abcd.mjs`, `bcd.mjs`, `e.mjs`, `f.mjs` then `f2.mjs`, `gh.mjs` then `h.mjs`, `ijklm.mjs`). File names in the tables are short: `dialog:58` is `tokens/dialog.tokens.json` line 58, `dialog.css:48` is `src/components/dialog.css` line 48, `002/spec.md` is `specs/002-token-refinement/spec.md`.

## A. Groups under `ins` in the element token files

Measured: the 40 files of the resolver's base set other than vocabulary, palette, scales, type and page were walked; a subgroup is a part when its key is in the vocabulary in force at its parent (the root vocabulary merged with every ancestor's own `$extensions["com.toghen"].css.parts`, as Toghen's `vocabularyAt` does), else a plain sub-element group. One row per component group (top level or plain sub-element), 109 rows, 74 of them top level; part subgroups are listed in the last column with the parts nested below them in braces. "Applied at" is every `@apply` of the group's mixin in `src/**/*.css` (selector flattened by hand rule, `&` replaced by the parent). Plain groups found below a part: none.

| File:line | Group | Own tokens | Applied at | Direct subgroups |
|---|---|---|---|---|
| link:3 | `ins.link` | 6 | link.css:13 `a:any-link` | `hover` (i) pointer<br>`focus` (i) focus |
| divider:3 | `ins.divider` | 3 | divider.css:9 `hr` | none |
| table:3 | `ins.table` | 0 | no `@apply` | `cell` (iii) sub-element<br>`header` (iii) sub-element<br>`caption` (iii) sub-element |
| table:5 | `ins.table.cell` | 6 | table.css:15 `:is(th, td)` | none |
| table:31 | `ins.table.header` | 3 | table.css:19 `th` | none |
| table:45 | `ins.table.caption` | 3 | table.css:24 `caption` | none |
| table:60 | `ins.tableSort` | 7 | table.css:61 `insufferable-table th[aria-sort] > button` | `hover` (i) pointer<br>`focus` (i) focus<br>`sorted` (ii) own, sort: `:is([aria-sort=ascending] > *, [aria-sort=descending] > *)` |
| table:120 | `ins.tableRow` | 0 | table.css:79 `insufferable-table tbody > tr` | `selected` (ii) own, selection: `:has(input:checked)` [vocabulary has `:is([aria-selected=true], :checked)`] |
| callout:3 | `ins.callout` | 6 | callout.css:13 `:is([role=note], [role=alert])` | `danger` (ii) own, variant: `.danger` [vocabulary has `.danger`]<br>`warn` (ii) own, variant: `.warn` |
| tabs:3 | `ins.tabs` | 3 | tabs.css:13 `insufferable-tabs` | `tab` (iii) sub-element<br>`pill` (iii) sub-element |
| tabs:17 | `ins.tabs.tab` | 10 | tabs.css:22 `insufferable-tabs > button` | `selected` (i) selection<br>`hover` (i) pointer<br>`focus` (i) focus<br>`disabled` (i) availability |
| tabs:87 | `ins.tabs.pill` | 1 | tabs.css:27 `insufferable-tabs.pill` | `tab` (iii) sub-element |
| tabs:93 | `ins.tabs.pill.tab` | 5 | tabs.css:33 `insufferable-tabs.pill > button` | `selected` (i) selection → below it: hover, disabled<br>`hover` (i) pointer<br>`disabled` (i) availability |
| disclosure:3 | `ins.disclosure` | 5 | disclosure.css:14 `details` | `open` (i) disclosure<br>`summary` (iii) sub-element |
| disclosure:31 | `ins.disclosure.summary` | 6 | disclosure.css:19 `details > summary` | `hover` (i) pointer<br>`focus` (i) focus |
| icon:3 | `ins.icon` | 1 | icon.css:20 `insufferable-icon` | none |
| button:3 | `ins.button` | 12 | button.css:26 `@scope (:root, :host) to (insufferable-tabs, insufferable-menu, th[aria-sort], insufferable-calendar td) { button }` | `hover` (i) pointer<br>`active` (i) pointer<br>`focus` (i) focus<br>`disabled` (i) availability<br>`solid` (i) variant → below it: hover, active, disabled<br>`plain` (i) variant → below it: hover, active, disabled<br>`pressed` (i) selection → below it: hover, active, disabled |
| button:230 | `ins.iconButton` | 2 | button.css:30 `@scope (:root, :host) to (insufferable-tabs, insufferable-menu, th[aria-sort], insufferable-calendar td) { button[aria-label]:has(> insufferable-icon) }` | none |
| field:3 | `ins.label` | 3 | field.css:33 `label` | none |
| field:18 | `ins.field` | 12 | field.css:18 `:where(input:not([type=checkbox], [type=radio], [type=range], [type=color], [type=file], [type=hidden], [type=button], [type=submit], [type=reset], [type=image])), textarea, select` | `invalid` (i) validity<br>`focus` (i) focus<br>`disabled` (i) availability<br>`placeholder` (iii) sub-element |
| field:90 | `ins.field.placeholder` | 1 | field.css:22 `::placeholder` | none |
| listbox:3 | `ins.listbox` | 0 | no `@apply` | `option` (iii) sub-element |
| listbox:5 | `ins.listbox.option` | 8 | listbox.css:17 `select:is([multiple], [size]:not([size='1'])) option` | `hover` (i) pointer<br>`selected` (i) selection → below it: hover, focus, disabled<br>`focus` (i) focus<br>`disabled` (i) availability |
| choice:3 | `ins.choice` | 3 | choice.css:15 `label:has(> input:is([type=checkbox], [type=radio]))` | `disabled` (ii) own, availability: `:has(> input:is(:disabled, [aria-disabled=true]))` [vocabulary has `:is(:disabled, [aria-disabled=true])`] |
| choice:35 | `ins.checkbox` | 6 | choice.css:21 `input:is([type=checkbox], [type=radio]):not([role=switch])` | `focus` (i) focus |
| choice:68 | `ins.switch` | 10 | choice.css:34 `input[type=checkbox][role=switch]` | `selected` (i) selection<br>`focus` (i) focus<br>`disabled` (i) availability |
| segmented:3 | `ins.segmented` | 8 | segmented.css:19 `fieldset.segmented` | `focus` (ii) own, focus: `:has(input:focus-visible)` [vocabulary has `:focus-visible`]<br>`option` (iii) sub-element |
| segmented:54 | `ins.segmented.option` | 5 | segmented.css:35 `fieldset.segmented > label` | `hover` (i) pointer<br>`active` (i) pointer<br>`selected` (ii) own, selection: `:has(> input:checked)` [vocabulary has `:is([aria-selected=true], :checked)`] → below it: hover, active, disabled<br>`disabled` (ii) own, availability: `:has(> input:disabled)` [vocabulary has `:is(:disabled, [aria-disabled=true])`] |
| dialog:3 | `ins.dialog` | 8 | dialog.css:20 `dialog` | `backdrop` (iii) sub-element |
| dialog:37 | `ins.dialog.backdrop` | 1 | dialog.css:73 `dialog::backdrop` | none |
| dialog:44 | `ins.dialogHeader` | 1 | dialog.css:31 `dialog > header` | none |
| dialog:51 | `ins.dialogFooter` | 1 | dialog.css:43 `dialog > footer, dialog > form > footer` | none |
| dialog:58 | `ins.dialogSmall` | 1 | dialog.css:48 `dialog.small` | none |
| dialog:65 | `ins.dialogLarge` | 1 | dialog.css:52 `dialog.large` | none |
| dialog:72 | `ins.dialogAlert` | 2 | dialog.css:56 `dialog[role=alertdialog]` | none |
| dialog:83 | `ins.dialogFloating` | 1 | dialog.css:60 `dialog:not(:modal)` | none |
| menu:3 | `ins.menu` | 8 | menu.css:13 `insufferable-menu` | `item` (iii) sub-element<br>`separator` (iii) sub-element |
| menu:37 | `ins.menu.item` | 10 | menu.css:37 `insufferable-menu > button` | `hover` (i) pointer<br>`active` (i) pointer<br>`focus` (i) focus<br>`disabled` (i) availability |
| menu:108 | `ins.menu.separator` | 1 | menu.css:41 `insufferable-menu > hr` | none |
| toolbar:3 | `ins.toolbar` | 1 | toolbar.css:11 `insufferable-toolbar` | none |
| count:3 | `ins.count` | 1 | count.css:11 `:is(button, summary, label, legend, insufferable-tree li > span) > data` | none |
| tag:3 | `ins.tag` | 5 | tag.css:10 `small.tag` | none |
| chips:3 | `ins.chips` | 1 | chips.css:16 `ul.chips` | `chip` (iii) sub-element |
| chips:9 | `ins.chips.chip` | 9 | chips.css:22 `ul.chips > li` | `remove` (iii) sub-element |
| chips:46 | `ins.chips.chip.remove` | 8 | chips.css:33 `ul.chips > li > button` | `hover` (i) pointer<br>`active` (i) pointer<br>`focus` (i) focus |
| choices:3 | `ins.choices` | 1 | choices.css:14 `fieldset.choices` | `option` (iii) sub-element |
| choices:9 | `ins.choices.option` | 7 | choices.css:21 `fieldset.choices > label` | `hover` (i) pointer<br>`selected` (ii) own, selection: `:has(> input:checked)` [vocabulary has `:is([aria-selected=true], :checked)`] → below it: hover, disabled<br>`disabled` (ii) own, availability: `:has(> input:disabled)` [vocabulary has `:is(:disabled, [aria-disabled=true])`]<br>`description` (iii) sub-element |
| choices:91 | `ins.choices.option.description` | 1 | choices.css:34 `fieldset.choices > label > small` | none |
| properties:3 | `ins.properties` | 2 | properties.css:24 `fieldset.properties` | `legend` (iii) sub-element<br>`name` (iii) sub-element<br>`mark` (iii) sub-element<br>`notice` (iii) sub-element |
| properties:13 | `ins.properties.legend` | 3 | properties.css:28 `fieldset.properties > legend` | none |
| properties:27 | `ins.properties.name` | 2 | properties.css:39 `fieldset.properties > div.property > label` | none |
| properties:38 | `ins.properties.mark` | 6 | properties.css:48 `fieldset.properties > div.property > input[type=checkbox]` | `selected` (ii) own, selection: `:checked` [vocabulary has `:is([aria-selected=true], :checked)`]<br>`focus` (i) focus |
| properties:88 | `ins.properties.notice` | 2 | properties.css:70 `fieldset.properties > div.property > :is([role=note], [role=alert])`<br>properties.css:79 `:is(fieldset.properties > div.property > :is([role=note], [role=alert])) > div` | none |
| status:3 | `ins.status` | 6 | status.css:19 `small.status` | `ok` (ii) own, variant: `.ok`<br>`warn` (ii) own, variant: `.warn`<br>`danger` (ii) own, variant: `.danger` [vocabulary has `.danger`]<br>`off` (ii) own, variant: `.off`<br>`new` (ii) own, variant: `.new` |
| log:3 | `ins.log` | 3 | log.css:14 `ol.log` | `time` (iii) sub-element |
| log:17 | `ins.log.time` | 2 | log.css:25 `ol.log > li > time` | none |
| tree:3 | `ins.tree` | 0 | no `@apply` | `indent` (iii) sub-element<br>`row` (iii) sub-element<br>`chevron` (iii) sub-element |
| tree:5 | `ins.tree.indent` | 3 | tree.css:30 `insufferable-tree ul ul` | none |
| tree:20 | `ins.tree.row` | 10 | tree.css:47 `insufferable-tree li[role=treeitem] > span` | `hover` (i) pointer<br>`selected` (ii) own, selection: `:is([aria-selected=true] > *)` [vocabulary has `:is([aria-selected=true], :checked)`] → below it: hover<br>`focus` (ii) own, focus: `:is(:focus-visible > *)` [vocabulary has `:focus-visible`] |
| tree:101 | `ins.tree.chevron` | 1 | tree.css:57 `insufferable-tree li[role=treeitem] > span::before` | none |
| shell:3 | `ins.shell` | 3 | shell.css:24 `insufferable-shell` | none |
| shell:18 | `ins.pane` | 7 | shell.css:43 `:is(aside, main, section).pane` | `side` (iii) sub-element<br>`head` (iii) sub-element<br>`group` (iii) sub-element<br>`overlay` (iii) sub-element |
| shell:48 | `ins.pane.side` | 3 | shell.css:33 `insufferable-shell > aside.pane` | none |
| shell:63 | `ins.pane.head` | 2 | shell.css:54 `:is(:is(aside, main, section).pane) > header` | `title` (iii) sub-element |
| shell:73 | `ins.pane.head.title` | 2 | shell.css:59 `:is(:is(aside, main, section).pane) > header > :is(h1, h2, h3, h4, h5, h6)` | none |
| shell:85 | `ins.pane.group` | 1 | shell.css:70 `:is(:is(aside, main, section).pane) hgroup` | `heading` (iii) sub-element<br>`note` (iii) sub-element |
| shell:91 | `ins.pane.group.heading` | 2 | shell.css:76 `:is(:is(aside, main, section).pane) hgroup > :is(h1, h2, h3, h4, h5, h6)` | none |
| shell:101 | `ins.pane.group.note` | 2 | shell.css:81 `:is(:is(aside, main, section).pane) hgroup > p` | none |
| shell:112 | `ins.pane.overlay` | 2 | shell.css:159 `insufferable-shell > aside.pane:popover-open` | `backdrop` (iii) sub-element |
| shell:122 | `ins.pane.overlay.backdrop` | 1 | shell.css:162 `insufferable-shell > aside.pane:popover-open::backdrop` | none |
| shell:130 | `ins.dock` | 6 | shell.css:90 `insufferable-toolbar.dock` | `button` (iii) sub-element |
| shell:156 | `ins.dock.button` | 9 | shell.css:95 `insufferable-toolbar.dock > button` | `hover` (i) pointer<br>`open` (ii) own, disclosure: `[aria-expanded=true]` [vocabulary has `[open]`] → below it: hover |
| shell:241 | `ins.splitter` | 1 | shell.css:123 `insufferable-splitter` | `hover` (i) pointer<br>`active` (i) pointer<br>`focus` (i) focus |
| progress:3 | `ins.progress` | 4 | progress.css:20 `progress:not(.spinner)` | none |
| progress:22 | `ins.progressValue` | 2 | progress.css:27 `progress:not(.spinner)::-webkit-progress-value`<br>progress.css:31 `progress:not(.spinner)::-moz-progress-bar` | none |
| progress:33 | `ins.progressBusy` | 1 | progress.css:41 `progress:not(.spinner):indeterminate` | none |
| spinner:3 | `ins.spinner` | 7 | progress.css:55 `progress.spinner` | none |
| meter:3 | `ins.meter` | 3 | meter.css:19 `meter` | none |
| meter:18 | `ins.meterOptimum` | 2 | meter.css:36 `meter::-webkit-meter-optimum-value`<br>meter.css:48 `meter:-moz-meter-optimum::-moz-meter-bar` | none |
| meter:29 | `ins.meterSuboptimum` | 2 | meter.css:40 `meter::-webkit-meter-suboptimum-value`<br>meter.css:52 `meter:-moz-meter-sub-optimum::-moz-meter-bar` | none |
| meter:40 | `ins.meterWorst` | 2 | meter.css:44 `meter::-webkit-meter-even-less-good-value`<br>meter.css:56 `meter:-moz-meter-sub-sub-optimum::-moz-meter-bar` | none |
| slider:3 | `ins.slider` | 6 | slider.css:17 `input[type=range]` | `hover` (i) pointer<br>`focus` (i) focus<br>`disabled` (i) availability |
| slider:48 | `ins.sliderTrack` | 3 | slider.css:20 `input[type=range]::-webkit-slider-runnable-track`<br>slider.css:24 `input[type=range]::-moz-range-track` | none |
| slider:63 | `ins.sliderThumb` | 3 | slider.css:32 `input[type=range]::-webkit-slider-thumb`<br>slider.css:38 `input[type=range]::-moz-range-thumb` | none |
| breadcrumb:3 | `ins.breadcrumb` | 3 | breadcrumb.css:18 `ol.breadcrumb` | none |
| breadcrumb:18 | `ins.breadcrumbSeparator` | 2 | breadcrumb.css:29 `ol.breadcrumb > li:not(:last-child)::after` | none |
| breadcrumb:29 | `ins.breadcrumbCurrent` | 2 | breadcrumb.css:38 `ol.breadcrumb [aria-current=page]` | none |
| pagination:3 | `ins.pagination` | 2 | pagination.css:18 `ul.pagination` | none |
| pagination:14 | `ins.paginationItem` | 9 | pagination.css:31 `ul.pagination > li > :is(a, button)` | `hover` (i) pointer<br>`active` (i) pointer<br>`focus` (i) focus<br>`current` (i) selection<br>`disabled` (i) availability |
| card:3 | `ins.card` | 7 | card.css:13 `:is(section, article, aside, div).card` | none |
| tooltip:3 | `ins.tooltip` | 8 | tooltip.css:15 `insufferable-tooltip` | none |
| tooltip:38 | `ins.tooltipTrigger` | 2 | tooltip.css:28 `:where([interestfor])` | none |
| toast:3 | `ins.toasts` | 4 | toast.css:25 `.toasts` | none |
| toast:22 | `ins.toast` | 12 | toast.css:35 `.toast` | `danger` (i) variant |
| popover:3 | `ins.popover` | 10 | popover.css:16 `:is(div, section)[popover]` | none |
| avatar:3 | `ins.avatar` | 6 | avatar.css:21 `:is(img, span).avatar` | none |
| avatar:30 | `ins.avatars` | 2 | avatar.css:40 `ul.avatars > li > .avatar` | none |
| skeleton:3 | `ins.skeleton` | 4 | skeleton.css:17 `:is(div, span).skeleton` | `circle` (ii) own, variant: `.circle` |
| empty:3 | `ins.empty` | 6 | empty.css:15 `:is(section, div).empty` | none |
| empty:30 | `ins.emptyHeading` | 1 | empty.css:22 `:is(:is(section, div).empty) > :is(h1, h2, h3, h4)` | none |
| drawer:3 | `ins.drawer` | 9 | drawer.css:25 `dialog.drawer` | `start` (ii) own, variant: `.start`<br>`backdrop` (iii) sub-element |
| drawer:65 | `ins.drawer.backdrop` | 2 | drawer.css:73 `dialog.drawer::backdrop` | none |
| calendar:3 | `ins.calendar` | 3 | calendar.css:12 `insufferable-calendar` | none |
| calendar:18 | `ins.calendarTitle` | 2 | calendar.css:27 `insufferable-calendar > header > h2` | none |
| calendar:29 | `ins.calendarWeekday` | 2 | calendar.css:44 `insufferable-calendar th` | none |
| calendar:40 | `ins.calendarDay` | 11 | calendar.css:58 `insufferable-calendar td > button` | `hover` (i) pointer<br>`active` (i) pointer<br>`focus` (i) focus<br>`today` (ii) own, current: `[aria-current=date]`<br>`selected` (ii) own, selection: `[aria-selected=true] > *` [vocabulary has `:is([aria-selected=true], :checked)`] → below it: hover<br>`disabled` (i) availability |
| combobox:3 | `ins.combobox` | 9 | combobox.css:23 `insufferable-combobox > ul[role=listbox]` | none |
| combobox:42 | `ins.comboboxOption` | 5 | combobox.css:27 `insufferable-combobox > ul[role=listbox] > li` | `hover` (i) pointer<br>`selected` (i) selection → below it: hover<br>`disabled` (i) availability |
| combobox:97 | `ins.comboboxEmpty` | 3 | combobox.css:31 `insufferable-combobox > ul[role=listbox] > li.empty` | none |

Direct subgroups of component groups: 64 vocabulary parts (i), 23 respelled parts (ii), 35 plain sub-element groups (iii). Groups that declare parts of their own: 14 (`ins.tableSort`, `ins.tableRow`, `ins.callout`, `ins.choice`, `ins.segmented`, `ins.segmented.option`, `ins.choices.option`, `ins.properties.mark`, `ins.status`, `ins.tree.row`, `ins.dock.button`, `ins.skeleton`, `ins.drawer`, `ins.calendarDay`).

Groups that declare a part of their own, with every entry:

| Group | Axis | Name | Selector | Vocabulary selector of the same name |
|---|---|---|---|---|
| `ins.tableSort` | sort (axis not in the vocabulary) | sorted | `:is([aria-sort=ascending] > *, [aria-sort=descending] > *)` | none (new name) |
| `ins.tableRow` | selection | selected | `:has(input:checked)` | `:is([aria-selected=true], :checked)` |
| `ins.callout` | variant | warn | `.warn` | none (new name) |
| `ins.callout` | variant | danger | `.danger` | `.danger` (same: redundant) |
| `ins.choice` | availability | disabled | `:has(> input:is(:disabled, [aria-disabled=true]))` | `:is(:disabled, [aria-disabled=true])` |
| `ins.segmented` | focus | focus | `:has(input:focus-visible)` | `:focus-visible` |
| `ins.segmented.option` | selection | selected | `:has(> input:checked)` | `:is([aria-selected=true], :checked)` |
| `ins.segmented.option` | availability | disabled | `:has(> input:disabled)` | `:is(:disabled, [aria-disabled=true])` |
| `ins.choices.option` | selection | selected | `:has(> input:checked)` | `:is([aria-selected=true], :checked)` |
| `ins.choices.option` | availability | disabled | `:has(> input:disabled)` | `:is(:disabled, [aria-disabled=true])` |
| `ins.properties.mark` | selection | selected | `:checked` | `:is([aria-selected=true], :checked)` |
| `ins.status` | variant | ok | `.ok` | none (new name) |
| `ins.status` | variant | warn | `.warn` | none (new name) |
| `ins.status` | variant | danger | `.danger` | `.danger` (same: redundant) |
| `ins.status` | variant | off | `.off` | none (new name) |
| `ins.status` | variant | new | `.new` | none (new name) |
| `ins.tree.row` | selection | selected | `:is([aria-selected=true] > *)` | `:is([aria-selected=true], :checked)` |
| `ins.tree.row` | focus | focus | `:is(:focus-visible > *)` | `:focus-visible` |
| `ins.dock.button` | disclosure | open | `[aria-expanded=true]` | `[open]` |
| `ins.skeleton` | variant | circle | `.circle` | none (new name) |
| `ins.drawer` | variant | start | `.start` | none (new name) |
| `ins.calendarDay` | selection | selected | `[aria-selected=true] > *` | `:is([aria-selected=true], :checked)` |
| `ins.calendarDay` | current (axis not in the vocabulary) | today | `[aria-current=date]` | none (new name) |

Parts inherited from an ancestor group's own vocabulary, not the root's (shown above as "below it"): `ins.segmented.option.selected.disabled` and `ins.choices.option.selected.disabled`, both `:has(> input:disabled)`.

## B. Sibling groups that name a sub-element of another group

Measured: every top-level group whose camelCase name starts with another top-level group's name followed by a capital (26 found); those whose `@apply` selector is a descendant, a child, a pseudo-element or another element are listed here (16), the rest in C. The tail was checked against the vocabulary in force at the target group (the root vocabulary and the group's own parts) and against the target group's existing keys. "Named in" is every file line that writes the group's name as a word, outside `dist/`, `node_modules/` and the built copy in `examples/app/`; `dist` and the custom properties are not affected, since `comboboxOption` and `combobox.option` both give `--ins-combobox-option-…`.

| Old path | Proposed | File:line | Applied at | What it is | Collision | Named in |
|---|---|---|---|---|---|---|
| `ins.tableSort` | `ins.table.sort` | table:60 | table.css:61 `insufferable-table th[aria-sort] > button` | descendant element (the button in a sortable header) | none. Its own part `sorted` (axis `sort`, not a vocabulary axis) goes with it | tokens: table:60<br>other: decisions.md:1014 |
| `ins.tableRow` | `ins.table.row` | table:120 | table.css:79 `insufferable-table tbody > tr` | descendant element (`tr`) | none. Holds no token of its own, only the part `selected`, respelled `:has(input:checked)` | tokens: table:120<br>docs: specs.md:401<br>other: decisions.md:1014 |
| `ins.dialogHeader` | `ins.dialog.header` | dialog:44 | dialog.css:31 `dialog > header` | child element | none | tokens: dialog:44<br>kdl: dialog.component.kdl:1, 30<br>docs: specs.md:533<br>other: decisions.md:1048 |
| `ins.dialogFooter` | `ins.dialog.footer` | dialog:51 | dialog.css:43 `dialog > footer, dialog > form > footer` | child element | none | tokens: dialog:51<br>kdl: dialog.component.kdl:1, 43<br>docs: specs.md:533<br>other: decisions.md:1048 |
| `ins.sliderTrack` | `ins.slider.track` | slider:48 | slider.css:20 `input[type=range]::-webkit-slider-runnable-track`<br>slider.css:24 `input[type=range]::-moz-range-track` | pseudo-element, one spelling per engine (2 `@apply`) | none | tokens: slider:48<br>kdl: slider.component.kdl:1, 11<br>docs: specs.md:792<br>other: decisions.md:882 |
| `ins.sliderThumb` | `ins.slider.thumb` | slider:63 | slider.css:32 `input[type=range]::-webkit-slider-thumb`<br>slider.css:38 `input[type=range]::-moz-range-thumb` | pseudo-element, one spelling per engine (2 `@apply`) | none | tokens: slider:63<br>kdl: slider.component.kdl:1, 12<br>docs: specs.md:792<br>other: decisions.md:882 |
| `ins.breadcrumbSeparator` | `ins.breadcrumb.separator` | breadcrumb:18 | breadcrumb.css:29 `ol.breadcrumb > li:not(:last-child)::after` | pseudo-element (`::after`) of a child | none | tokens: breadcrumb:18<br>kdl: breadcrumb.component.kdl:2, 21<br>docs: specs.md:818<br>other: decisions.md:882 |
| `ins.breadcrumbCurrent` | `ins.breadcrumb.current` | breadcrumb:29 | breadcrumb.css:38 `ol.breadcrumb [aria-current=page]` | descendant element in a state (`[aria-current=page]`) | **COLLISION: `current` is a vocabulary part** (selection, `[aria-current=page]`). Nested, Toghen reads it as a part of `breadcrumb` and writes it on `ol.breadcrumb` itself, where it never matches; the hand `@apply` at breadcrumb.css:38 would find no mixin | tokens: breadcrumb:29<br>kdl: breadcrumb.component.kdl:2, 18<br>docs: specs.md:817<br>other: decisions.md:882 |
| `ins.paginationItem` | `ins.pagination.item` | pagination:14 | pagination.css:31 `ul.pagination > li > :is(a, button)` | descendant element (`a` or `button`) | none. Its parts `hover, active, focus, current, disabled` go with it | tokens: pagination:14<br>kdl: pagination.component.kdl:1, 4, 11, 12, 13<br>docs: specs.md:836<br>other: decisions.md:882 |
| `ins.tooltipTrigger` | `ins.tooltip.trigger` | tooltip:38 | tooltip.css:28 `:where([interestfor])` | another element, not a descendant (`:where([interestfor])`) | no name collision; it is not inside the tooltip, so "sub-element" holds only loosely | tokens: tooltip:38<br>docs: specs.md:867<br>other: decisions.md:917 |
| `ins.emptyHeading` | `ins.empty.heading` | empty:30 | empty.css:22 `:is(:is(section, div).empty) > :is(h1, h2, h3, h4)` | child element | none | tokens: empty:30<br>kdl: empty.component.kdl:1, 18<br>other: decisions.md:1014 |
| `ins.calendarTitle` | `ins.calendar.title` | calendar:18 | calendar.css:27 `insufferable-calendar > header > h2` | descendant element (`h2`) | none | tokens: calendar:18<br>kdl: calendar.component.kdl:1, 15<br>other: decisions.md:1014 |
| `ins.calendarWeekday` | `ins.calendar.weekday` | calendar:29 | calendar.css:44 `insufferable-calendar th` | descendant element (`th`) | none | tokens: calendar:29<br>kdl: calendar.component.kdl:2, 24, 28, 32, 36, 40, 44, 48<br>other: decisions.md:1014 |
| `ins.calendarDay` | `ins.calendar.day` | calendar:40 | calendar.css:58 `insufferable-calendar td > button` | descendant element (`td > button`) | none. Its own parts `selected` (`[aria-selected=true] > *`) and `today` (axis `current`, not a vocabulary axis) go with it | tokens: calendar:40<br>kdl: calendar.component.kdl:22, 26, 30, 34, 38, 42, 46, 53, 56, 59, 62, 65, 68, 116, 119, 122, 125, 128, 131; calendarday.component.kdl:1, 5, 12, 13, 14<br>other: decisions.md:1014 |
| `ins.comboboxOption` | `ins.combobox.option` | combobox:42 | combobox.css:27 `insufferable-combobox > ul[role=listbox] > li` | child element (`li`) | none | tokens: combobox:42<br>kdl: comboboxoption.component.kdl:1, 4, 12<br>docs: specs.md:906<br>other: 002/spec.md:23, 43 |
| `ins.comboboxEmpty` | `ins.combobox.empty` | combobox:97 | combobox.css:31 `insufferable-combobox > ul[role=listbox] > li.empty` | a class on the option element (`li.empty`); also receives `--ins-combobox-option` | no name collision; it is a class variant of the option, see C (`combobox.option.empty`) | tokens: combobox:97 |

## C. Sibling groups that name a variant or a platform part

Measured: the same 26 prefixed siblings; the 12 whose selector is the base group's own element under a class, an attribute, a pseudo-class or a pseudo-element (two of them, `comboboxEmpty` and `breadcrumbCurrent`, are also in B). The selector is the one the group's mixin is applied under in `src/components/*.css`; "difference" is that selector less the base group's own.

| Group | File:line | Applied at | Difference from the base | Kind | Proposed | Named in |
|---|---|---|---|---|---|---|
| `ins.dialogSmall` | dialog:58 | dialog.css:48 `dialog.small` | `.small` | class | `ins.dialog.small`, a part: `variant.small = ".small"` in `ins.dialog`'s own parts | tokens: dialog:58; scales:298<br>kdl: dialog.component.kdl:1, 25<br>other: decisions.md:1048; 002/spec.md:45 |
| `ins.dialogLarge` | dialog:65 | dialog.css:52 `dialog.large` | `.large` | class | `ins.dialog.large`, a part: `variant.large = ".large"` | tokens: dialog:65; scales:302<br>kdl: dialog.component.kdl:2, 26<br>other: decisions.md:1048 |
| `ins.dialogAlert` | dialog:72 | dialog.css:56 `dialog[role=alertdialog]` | `[role=alertdialog]` | attribute | `ins.dialog.alert`, a part spelled `[role=alertdialog]` (not a class: ruling 3 names classes only) | tokens: dialog:4, 72<br>docs: specs.md:535<br>other: decisions.md:1048 |
| `ins.dialogFloating` | dialog:83 | dialog.css:60 `dialog:not(:modal)` | `:not(:modal)` | pseudo-class | `ins.dialog.floating`, a part spelled `:not(:modal)` (not a class) | tokens: dialog:4, 83<br>kdl: dialog.component.kdl:2<br>docs: specs.md:536<br>other: decisions.md:1048 |
| `ins.progressValue` | progress:22 | progress.css:27 `progress:not(.spinner)::-webkit-progress-value`<br>progress.css:31 `progress:not(.spinner)::-moz-progress-bar` | `::-webkit-progress-value`<br>`::-moz-progress-bar` | pseudo-element (platform part), one spelling per engine | stays (ruling 3). As a plain subgroup it would be `ins.progress.value`, as `dialog.backdrop` and `field.placeholder` already are | tokens: progress:22<br>kdl: progress.component.kdl:1, 8<br>docs: specs.md:784<br>other: decisions.md:882 |
| `ins.progressBusy` | progress:33 | progress.css:41 `progress:not(.spinner):indeterminate` | `:indeterminate` | pseudo-class (platform state) | stays (ruling 3). As a part it would be `ins.progress.busy` spelled `:indeterminate` | tokens: progress:33 |
| `ins.meterOptimum` | meter:18 | meter.css:36 `meter::-webkit-meter-optimum-value`<br>meter.css:48 `meter:-moz-meter-optimum::-moz-meter-bar` | `::-webkit-meter-optimum-value`<br>`:-moz-meter-optimum::-moz-meter-bar` | pseudo-element (WebKit); pseudo-class + pseudo-element (Gecko) | stays (ruling 3). As a plain subgroup: `ins.meter.optimum` | tokens: meter:18<br>kdl: meter.component.kdl:16<br>docs: specs.md:787<br>other: decisions.md:882 |
| `ins.meterSuboptimum` | meter:29 | meter.css:40 `meter::-webkit-meter-suboptimum-value`<br>meter.css:52 `meter:-moz-meter-sub-optimum::-moz-meter-bar` | `::-webkit-meter-suboptimum-value`<br>`:-moz-meter-sub-optimum::-moz-meter-bar` | pseudo-element (WebKit); pseudo-class + pseudo-element (Gecko) | stays (ruling 3). As a plain subgroup: `ins.meter.suboptimum` | tokens: meter:29<br>kdl: meter.component.kdl:18<br>docs: specs.md:787<br>other: decisions.md:882 |
| `ins.meterWorst` | meter:40 | meter.css:44 `meter::-webkit-meter-even-less-good-value`<br>meter.css:56 `meter:-moz-meter-sub-sub-optimum::-moz-meter-bar` | `::-webkit-meter-even-less-good-value`<br>`:-moz-meter-sub-sub-optimum::-moz-meter-bar` | pseudo-element (WebKit); pseudo-class + pseudo-element (Gecko) | stays (ruling 3). As a plain subgroup: `ins.meter.worst` | tokens: meter:40<br>kdl: meter.component.kdl:21<br>docs: specs.md:787<br>other: decisions.md:882 |
| `ins.comboboxEmpty` | combobox:97 | combobox.css:31 `insufferable-combobox > ul[role=listbox] > li.empty` | `> li.empty` | class, on the option element | `ins.combobox.option.empty`, a part: `variant.empty = ".empty"` in the option's own parts (or the plain subgroup `ins.combobox.empty`, B) | tokens: combobox:97 |
| `ins.iconButton` | button:230 | button.css:30 `button[aria-label]:has(> insufferable-icon)` | n/a | attribute + `:has()`, on the button element | `ins.button.icon`, a part spelled `[aria-label]:has(> insufferable-icon)`. The prefix is `icon`, but the group is a button, not a part of `ins.icon` | tokens: button:230<br>kdl: iconbutton.component.kdl:2, 16<br>docs: specs.md:436 |
| `ins.breadcrumbCurrent` | breadcrumb:29 | breadcrumb.css:38 `ol.breadcrumb [aria-current=page]` | `[aria-current=page]` | attribute, on a descendant | not `ins.breadcrumb.current` (B: collides). Either a link group with the vocabulary part, `ins.breadcrumb.item.current`, or `current` respelled in `ins.breadcrumb`'s own parts as a descendant | tokens: breadcrumb:29<br>kdl: breadcrumb.component.kdl:2, 18<br>docs: specs.md:817<br>other: decisions.md:882 |

Not yet weighed in ruling 3: `decisions.md:1048` records that `small`, `alert` and `floating` were parts of `dialog` once, and that the FigCraft sync then moved `ins.dialog.inlineSize` into a `variant` collection and dropped the old variable, "which was refused as breaking"; the sibling groups were the answer. Whether the sync still does this was not checked.

Variants that are already inside their group, for comparison (from A):

| Group | Spelled as | Selector | Kind |
|---|---|---|---|
| `ins.button.solid, .plain` | vocabulary parts (variant) | `.solid`, `.plain` | class |
| `ins.toast.danger` | vocabulary part (variant) | `.danger` | class |
| `ins.callout.warn, .danger` | own parts (`.danger` repeats the vocabulary) | `.warn`, `.danger` | class |
| `ins.status.ok, .warn, .danger, .off, .new` | own parts (`.danger` repeats the vocabulary) | `.ok` `.warn` `.danger` `.off` `.new` | class |
| `ins.skeleton.circle` | own part, and also applied by hand: skeleton.css:21 `:is(:is(div, span).skeleton).circle` | `.circle` | class |
| `ins.drawer.start` | own part | `.start` | class |
| `ins.tabs.pill` | plain subgroup (iii), applied by hand: tabs.css:27 `insufferable-tabs.pill`; its `tab` at tabs.css:33 `insufferable-tabs.pill > button` | `.pill` | class |
| `ins.pane.side` | plain subgroup (iii), applied by hand: shell.css:33 `insufferable-shell > aside.pane` | `insufferable-shell > aside.pane` | the same element in a context |
| `ins.pane.overlay` | plain subgroup (iii), applied by hand: shell.css:159 `insufferable-shell > aside.pane:popover-open` | `:popover-open` | pseudo-class |
| `ins.table.header` | plain subgroup (iii), applied by hand: table.css:19 `th` (decisions.md:358: "not a part") | `th`, which also takes `ins.table.cell` | element type |

Top-level groups that are a class or an attribute of another group's element (not prefixed, so not siblings in the sense above):

| Group | Applied at | The other group on that element |
|---|---|---|
| `ins.spinner` | progress.css:55 `progress.spinner` | `ins.progress`, kept off it by `progress:not(.spinner)`; own file `spinner.tokens.json`, stylesheet `progress.css` |
| `ins.drawer` | drawer.css:25 `dialog.drawer` | `ins.dialog` (`dialog` matches too: the drawer takes the dialog's mixin first, drawer.css resets its border and radius) |
| `ins.dock` | shell.css:90 `insufferable-toolbar.dock` | `ins.toolbar` (`insufferable-toolbar`) |
| `ins.switch` | choice.css:34 `input[type=checkbox][role=switch]` | `ins.checkbox`, kept off it by `:not([role=switch])` |
| `ins.iconButton` | button.css:30 `@scope (:root, :host) to (insufferable-tabs, insufferable-menu, th[aria-sort], insufferable-calendar td) { button[aria-label]:has(> insufferable-icon) }` | `ins.button` |

## D. Plural or odd containers

Measured: the 74 top-level groups; listed are those with a plural name, those with no token of their own, and those whose file is named after another group. "Applied at" as in A.

| Group | File:line | Why listed | Holds | Applied at | Singular beside it |
|---|---|---|---|---|---|
| `ins.toasts` | toast:3 | plural, beside `toast` | 4 tokens: `insetBlockEnd` = `space.3`, `insetInlineEnd` = `space.3`, `inlineSize` = `size.toast`, `gap` = `space.2` | toast.css:25 `.toasts` | `ins.toast` (toast:22), a sibling, not nested |
| `ins.avatars` | avatar:30 | plural, beside `avatar`; it is not the stack but an avatar inside one (the ring that parts it from the next) | 2 tokens: `borderColor` = `color.surface`, `borderWidth` = `border.2` | avatar.css:40 `ul.avatars > li > .avatar` | `ins.avatar` (avatar:3), a sibling |
| `ins.tabs` | tabs:3 | plural container | 3 tokens: `gap` = `space.1`, `borderBottomColor` = `color.line`, `borderBottomWidth` = `border.1`; subgroups `tab`, `pill` | tabs.css:13 `insufferable-tabs` | `ins.tabs.tab`, nested |
| `ins.chips` | chips:3 | plural container | 1 tokens: `gap` = `space.1`; subgroups `chip` | chips.css:16 `ul.chips` | `ins.chips.chip`, nested |
| `ins.choices` | choices:3 | plural container (and `ins.choice` is another thing: a label with a checkbox or radio) | 1 tokens: `gap` = `space.1`; subgroups `option` | choices.css:14 `fieldset.choices` | `ins.choices.option`, nested |
| `ins.properties` | properties:3 | plural container | 2 tokens: `rowGap` = `space.2`, `columnGap` = `space.2`; subgroups `legend`, `name`, `mark`, `notice` | properties.css:24 `fieldset.properties` | none: `legend`, `name`, `mark`, `notice` nested; the row `div.property` has no group |
| `ins.table` | table:3 | no token of its own | 0 tokens; subgroups `cell`, `header`, `caption` | no `@apply` | - |
| `ins.listbox` | listbox:3 | no token of its own | 0 tokens; subgroups `option` | no `@apply` | - |
| `ins.tree` | tree:3 | no token of its own | 0 tokens; subgroups `indent`, `row`, `chevron` | no `@apply` | - |
| `ins.tableRow` | table:120 | no token of its own, only a part | 0 tokens; subgroups `selected` | table.css:79 `insufferable-table tbody > tr` | - |

Files that hold a top-level group not named after the file (prefixed siblings of B and C left out):

| File | Groups |
|---|---|
| button.tokens.json | `button`, **`iconButton`** |
| field.tokens.json | **`label`**, `field` |
| choice.tokens.json | `choice`, **`checkbox`**, **`switch`** |
| shell.tokens.json | `shell`, **`pane`**, **`dock`**, **`splitter`** |
| toast.tokens.json | **`toasts`**, `toast` |
| avatar.tokens.json | `avatar`, **`avatars`** |

Token files with no stylesheet of the same name: `spinner`. Stylesheets with no token file of the same name: none.


## E. Rule violations

Measured over the 618 leaf tokens of the 40 element files. A leaf is an object with `$value`; an alias is a `$value` that is one whole `{path}` string.

### E1. Element tokens whose `$value` is a literal (1)

| File:line | Path | `$type` | `$value` | Aliases inside a composite |
|---|---|---|---|---|
| drawer:53 | `ins.drawer.start.borderInlineStartWidth` | dimension | `{"value":0,"unit":"px"}` | none |

### E2. Element tokens that alias a primitive (`ins.quanta.*`, `palette.*`, `ins.font.*`) (6)

| File:line | Path | Reads | Resolved type |
|---|---|---|---|
| count:5 | `ins.count.fontWeight` | `ins.font.weight.regular` | fontWeight |
| chips:59 | `ins.chips.chip.remove.inlineSize` | `ins.font.size.icon` | dimension |
| chips:63 | `ins.chips.chip.remove.blockSize` | `ins.font.size.icon` | dimension |
| properties:33 | `ins.properties.name.fontFamily` | `ins.font.family.mono` | fontFamily |
| log:22 | `ins.log.time.fontFamily` | `ins.font.family.mono` | fontFamily |
| breadcrumb:35 | `ins.breadcrumbCurrent.fontWeight` | `ins.font.weight.medium` | fontWeight |

By primitive read: `ins.font.family.mono` 2, `ins.font.size.icon` 2, `ins.font.weight.medium` 1, `ins.font.weight.regular` 1.

### E3. Cross-type aliases

How the type was decided: each property key is given the role family it should read, by its CSS meaning (table below, last column); an alias is "cross-type" when the family it reads (`ins.<family>`, the first two segments of the path; three for `ins.font.*`) is another one. `$type` cannot decide it: radius, space, border and size are all `dimension`. Separately, the declared `$type` of each alias was compared with the resolved `$type` of its target.

Every property key in the element files, and the families it reads (count):

| Property key | Families read (count) | Family expected by the rule |
|---|---|---|
| `accentColor` | `ins.color` 1 | `ins.color` |
| `animationDuration` | `ins.motion` 3 | `ins.motion` |
| `backgroundColor` | `ins.color` 116 | `ins.color` |
| `blockSize` | `ins.size` 14, `ins.font.size` 1 | `ins.size` |
| `borderBlockStartColor` | `ins.color` 1 | `ins.color` |
| `borderBlockStartWidth` | `ins.border` 1 | `ins.border` |
| `borderBottomColor` | `ins.color` 5 | `ins.color` |
| `borderBottomWidth` | `ins.border` 3 | `ins.border` |
| `borderColor` | `ins.color` 47 | `ins.color` |
| `borderInlineEndWidth` | `ins.border` 1 | `ins.border` |
| `borderInlineStartColor` | `ins.color` 7 | `ins.color` |
| `borderInlineStartWidth` | `ins.border` 5 | `ins.border` |
| `borderRadius` | `ins.radius` 42, `ins.space` 2 | `ins.radius` |
| `borderTopColor` | `ins.color` 1 | `ins.color` |
| `borderWidth` | `ins.border` 19 | `ins.border` |
| `boxShadow` | `ins.shadow` 7 | `ins.shadow` |
| `color` | `ins.color` 101 | `ins.color` |
| `columnGap` | `ins.space` 4 | `ins.space` |
| `font` | `ins.typography` 31 | `ins.typography` |
| `fontFamily` | `ins.font.family` 2 | `ins.font.family` |
| `fontWeight` | `ins.font.weight` 2 | `ins.font.weight` |
| `gap` | `ins.space` 31 | `ins.space` |
| `inlineSize` | `ins.size` 17, `ins.font.size` 1 | `ins.size` |
| `insetBlockEnd` | `ins.space` 1 | `ins.space` |
| `insetInlineEnd` | `ins.space` 1 | `ins.space` |
| `interestDelayEnd` | `ins.motion` 1 | `ins.motion` |
| `interestDelayStart` | `ins.motion` 1 | `ins.motion` |
| `marginBlock` | `ins.space` 6 | `ins.space` |
| `maxBlockSize` | `ins.size` 1 | `ins.size` |
| `maxInlineSize` | `ins.size` 3 | `ins.size` |
| `minBlockSize` | `ins.size` 5 | `ins.size` |
| `minInlineSize` | `ins.size` 2 | `ins.size` |
| `outlineColor` | `ins.color` 35 | `ins.color` |
| `outlineOffset` | `ins.border` 17 | `ins.border` |
| `outlineWidth` | `ins.border` 17 | `ins.border` |
| `padding` | `ins.space` 11 | `ins.space` |
| `paddingBlock` | `ins.space` 16 | `ins.space` |
| `paddingBlockEnd` | `ins.space` 3 | `ins.space` |
| `paddingInline` | `ins.space` 20 | `ins.space` |
| `paddingInlineEnd` | `ins.space` 1 | `ins.space` |
| `paddingInlineStart` | `ins.space` 2 | `ins.space` |
| `rowGap` | `ins.space` 3 | `ins.space` |
| `textDecorationThickness` | `ins.border` 2 | no rule (listed below) |
| `textUnderlineOffset` | `ins.border` 1 | no rule (listed below) |
| `transitionDuration` | `ins.motion` 3 | `ins.motion` |

Cross-type aliases by that rule (4):

| File:line | Path | Reads | Family expected | Note |
|---|---|---|---|---|
| chips:59 | `ins.chips.chip.remove.inlineSize` | `ins.font.size.icon` | `ins.size` | also a primitive read (E2) |
| chips:63 | `ins.chips.chip.remove.blockSize` | `ins.font.size.icon` | `ins.size` | also a primitive read (E2) |
| status:63 | `ins.status.warn.borderRadius` | `ins.space.0` | `ins.radius` |  |
| status:77 | `ins.status.danger.borderRadius` | `ins.space.0` | `ins.radius` |  |

Aliases on a key with no rule (3), for the plan to judge:

| File:line | Path | Reads |
|---|---|---|
| link:9 | `ins.link.textDecorationThickness` | `ins.border.1` |
| link:13 | `ins.link.textUnderlineOffset` | `ins.border.outset` |
| link:34 | `ins.link.hover.textDecorationThickness` | `ins.border.2` |

Declared `$type` against the target's resolved `$type`: 0 mismatches. Aliases to a path that does not exist: 0. Element tokens with no `$type` of their own or inherited: 0.


### E4. Tokens keyed by a physical property (9)

Measured: key contains `Top`, `Bottom`, `Left` or `Right`, or is `top`, `bottom`, `left`, `right`, `width`, `height` or a `min`/`max` of the last two.

| File:line | Path | Key | Reads |
|---|---|---|---|
| table:18 | `ins.table.cell.borderBottomColor` | `borderBottomColor` | `ins.color.line` |
| table:22 | `ins.table.cell.borderBottomWidth` | `borderBottomWidth` | `ins.border.1` |
| table:36 | `ins.table.header.borderBottomColor` | `borderBottomColor` | `ins.color.lineStrong` |
| tabs:9 | `ins.tabs.borderBottomColor` | `borderBottomColor` | `ins.color.line` |
| tabs:13 | `ins.tabs.borderBottomWidth` | `borderBottomWidth` | `ins.border.1` |
| tabs:34 | `ins.tabs.tab.borderBottomColor` | `borderBottomColor` | `ins.color.clear` |
| tabs:38 | `ins.tabs.tab.borderBottomWidth` | `borderBottomWidth` | `ins.border.2` |
| tabs:59 | `ins.tabs.tab.selected.borderBottomColor` | `borderBottomColor` | `ins.color.accent` |
| spinner:21 | `ins.spinner.borderTopColor` | `borderTopColor` | `ins.color.accent` |

## F. Readers of the roles to be renamed or merged

Measured: every text file of the repository (not `node_modules/`, `.git/`, `dist/`, `pnpm-lock.yaml`, fonts, images, the `.figcraft` archive) searched for the dotted path with and without `ins.`, the alias `{ins.…}`, the call `t(insufferable.ins.…)`, the custom property `--ins-…` and the slash path; then for the bare last name where it is distinctive (`sideMin`, `hintShow`, `text.3`, …) and by reading specs.md:127-130, 142, 1023 and 002/spec.md:26-27 for the generic ones. "Value" is the token's `$value` and, for a quantum, its length in `dist/insufferable.css`. "Ruling" is the name `specs/002-token-refinement/spec.md:281-287` proposes (002 = that file). The built copies under `examples/app/` (`insufferable.css`, `components/shell.js`, `shell.d.ts`) are counted apart: they change with a build, not by hand. Hits in `dev/`, `guide.md`, `README.md`, `scripts/`, `test/`, `CHANGELOG.md`: none for any role. Consumers outside this repository: see the note under the table.

| Role | Value | Ruling | Token readers (alias) | Stylesheets | TypeScript | Documents | Other (decisions, spec 002, FigCraft `.kdl`) | Built copies in `examples/app/` |
|---|---|---|---|---|---|---|---|---|
| `ins.size.hint` | `quanta.lu.199` = 12.4375rem (199px) (scales:286) | `size.measure.1` (199) | `tooltip.maxInlineSize` tooltip:31 | - | - | specs.md:869 | 002/spec.md:281 | insufferable.css ×3 |
| `ins.size.toast` | `quanta.lu.322` = 20.125rem (322px) (scales:290) | `size.measure.2` (322) | `toasts.inlineSize` toast:15 | - | - | specs.md:888 | 002/spec.md:26<br>002/spec.md:281<br>toast.component.kdl:13 | insufferable.css ×3 |
| `ins.size.list` | `quanta.lu.322` = 20.125rem (322px) (scales:294) | `size.measure.2` (322) | combobox:4 (in a `$description`)<br>`combobox.maxBlockSize` combobox:35 | - | - | - | decisions.md:948<br>002/spec.md:26<br>002/spec.md:281 | insufferable.css ×3 |
| `ins.size.dialogSmall` | `quanta.lu.322` = 20.125rem (322px) (scales:298) | `size.measure.2` (322) | `dialogSmall.inlineSize` dialog:62 | - | - | specs.md:534 | 002/spec.md:26<br>002/spec.md:281 | insufferable.css ×3 |
| `ins.size.dialogLarge` | `quanta.fi.610` = 38.125rem (610px) (scales:302) | `size.measure.4` (610) | `dialogLarge.inlineSize` dialog:69 | - | - | specs.md:534 | 002/spec.md:281 | insufferable.css ×3 |
| `ins.size.side` | `quanta.lu.322` = 20.125rem (322px) (scales:266) | `size.measure.2` (322) | `drawer.inlineSize` drawer:42<br>`pane.side.inlineSize` shell:52 | - | - | specs.md:128<br>specs.md:741<br>specs.md:997 | 002/spec.md:26<br>002/spec.md:281 | insufferable.css ×5 |
| `ins.size.sideMin` | `quanta.fi.233` = 14.5625rem (233px) (scales:270) | not in the table (233, read once) | `pane.side.minInlineSize` shell:56 | - | - | specs.md:765<br>specs.md:128 (bare) | decisions.md:661 | insufferable.css ×3 |
| `ins.size.sideMax` | `quanta.lu.521` = 32.5625rem (521px) (scales:274) | `size.measure.3` (521) | `pane.side.maxInlineSize` shell:60 | - | - | specs.md:128 (bare)<br>specs.md:765 (bare) | 002/spec.md:281<br>decisions.md:661 (bare) | insufferable.css ×3 |
| `ins.size.measure` | `quanta.lu.521` = 32.5625rem (521px) (scales:254) | `size.measure.3` (521); the token becomes a group, so `--ins-size-measure` goes | `dialog.inlineSize` dialog:35<br>`popover.maxInlineSize` popover:39 | - | - | specs.md:129<br>specs.md:532<br>specs.md:927 | decisions.md:240<br>002/spec.md:281 | insufferable.css ×5 |
| `ins.size.dock` | `quanta.fi.55` = 3.4375rem (55px) (scales:262) | not in the table | `dock.button.inlineSize` shell:187<br>`dock.button.minBlockSize` shell:191 | shell.css:138 `t()`<br>shell.css:154 `t()`<br>shell.css:168 `t()` | - | specs.md:127<br>specs.md:744 | splitter.component.kdl:14 | insufferable.css ×8 |
| `ins.size.shellNarrow` | `quanta.fi.987` = 61.6875rem (987px) (scales:278) | not in the table | - | shell.css:4 (comment) | shell.ts:9 (comment)<br>shell.ts:60 (`--ins-…`) | specs.md:130<br>specs.md:746 | decisions.md:683 | insufferable.css ×1<br>components/shell.d.ts:9<br>components/shell.js:9<br>components/shell.js:54 |
| `ins.size.shellPhone` | `quanta.fi.610` = 38.125rem (610px) (scales:282) | not in the table (610, the value of `size.measure.4`) | - | shell.css:6 (comment) | shell.ts:9 (comment)<br>shell.ts:61 (`--ins-…`) | specs.md:747<br>specs.md:130 (bare) | decisions.md:683 | insufferable.css ×1<br>components/shell.d.ts:9<br>components/shell.js:9<br>components/shell.js:55 |
| `ins.motion.spin` | 987 ms (scales:343) | stays | `spinner.animationDuration` spinner:31 | - | - | specs.md:785<br>specs.md:1023 | decisions.md:884 | insufferable.css ×3 |
| `ins.motion.sweep` | 1597 ms (scales:350) | stays | `progressBusy.animationDuration` progress:37<br>`skeleton.animationDuration` skeleton:30 | skeleton.css:4 (comment) | - | specs.md:784<br>specs.md:963<br>specs.md:1023 | decisions.md:884 | insufferable.css ×5 |
| `ins.motion.hintShow` | 377 ms (scales:357) | `motion.slow` (377 ms) | `tooltipTrigger.interestDelayStart` tooltip:42 | - | - | specs.md:1023 (bare) | 002/spec.md:282<br>002/spec.md:27 (bare) | insufferable.css ×3 |
| `ins.motion.hintHide` | 144 ms (scales:364) | `motion.fast` (144 ms) | `tooltipTrigger.interestDelayEnd` tooltip:46 | - | - | specs.md:1023 (bare) | 002/spec.md:282 | insufferable.css ×3 |
| `ins.motion.toast` | 233 ms (scales:371) | not in the table (233 ms, between fast and slow) | `toast.transitionDuration` toast:70 | - | - | specs.md:891<br>specs.md:1023 (`toast`, 233 ms) (bare) | decisions.md:924<br>002/spec.md:27 (`toast`) (bare) | insufferable.css ×3 |
| `ins.motion.drawer` | 377 ms (scales:378) | `motion.slow` (377 ms) | `drawer.transitionDuration` drawer:50<br>`drawer.backdrop.transitionDuration` drawer:72 | - | - | specs.md:999<br>specs.md:1023 (`drawer`, 377 ms) (bare) | decisions.md:1014<br>002/spec.md:282<br>002/spec.md:27 (`drawer`) (bare) | insufferable.css ×5 |
| `ins.typography.tag` | `fontFamily:font.family.sans,fontSize:font.size.xs,fontWeight:font.weight.semibold,letterSpacing:font.letterSpacing.wide,lineHeight:font.lineHeight.normal` (type:188) | `typography.caps` | `pane.group.heading.font` shell:98<br>`tag.font` tag:23 | - | - | specs.md:239<br>specs.md:598 | 002/spec.md:284 | insufferable.css ×6 |
| `ins.typography.dock` | `fontFamily:font.family.sans,fontSize:font.size.xs,fontWeight:font.weight.medium,letterSpacing:font.letterSpacing.normal,lineHeight:font.lineHeight.snug` (type:198) | `typography.caption` | `dock.button.font` shell:203 | - | - | specs.md:240 | decisions.md:638<br>002/spec.md:285 | insufferable.css ×4 |
| `ins.color.text.3` | `palette.gray.400` (theme.light:12)<br>`palette.gray.600` (theme.dark:12) | `color.text.disabled` | `button.disabled.color` button:78<br>`button.solid.disabled.color` button:125<br>`button.pressed.disabled.color` button:217<br>`calendarDay.disabled.color` calendar:143<br>`choice.disabled.color` choice:27<br>`choices.option.selected.disabled.color` choices:73<br>`choices.option.disabled.color` choices:84<br>`comboboxOption.disabled.color` combobox:89<br>`field.disabled.color` field:79<br>`field.placeholder.color` field:93<br>`listbox.option.selected.disabled.color` listbox:69<br>`listbox.option.disabled.color` listbox:86<br>`menu.item.disabled.color` menu:96<br>`paginationItem.disabled.color` pagination:83<br>`segmented.option.selected.disabled.color` segmented:122<br>`segmented.option.disabled.color` segmented:133<br>`tabs.tab.disabled.color` tabs:79<br>`tabs.pill.tab.selected.disabled.color` tabs:132<br>`tabs.pill.tab.disabled.color` tabs:149 | - | - | manual.md:237 (`--ins-…`)<br>specs.md:142 (`ins.color.text.1` · `2` · `3`) (bare) | 002/spec.md:287<br>002/spec.md:53 (bare)<br>002/spec.md:136 (bare)<br>002/spec.md:249 (bare) | insufferable.css ×39 |

Counts (alias readers in tokens · stylesheet lines · TypeScript lines · document lines · other lines):

| Role | Aliases | CSS | TS | Docs | Other |
|---|---|---|---|---|---|
| `size.hint` | 1 | 0 | 0 | 1 | 1 |
| `size.toast` | 1 | 0 | 0 | 1 | 3 |
| `size.list` | 1 | 0 | 0 | 0 | 3 |
| `size.dialogSmall` | 1 | 0 | 0 | 1 | 2 |
| `size.dialogLarge` | 1 | 0 | 0 | 1 | 1 |
| `size.side` | 2 | 0 | 0 | 3 | 2 |
| `size.sideMin` | 1 | 0 | 0 | 2 | 1 |
| `size.sideMax` | 1 | 0 | 0 | 2 | 2 |
| `size.measure` | 2 | 0 | 0 | 3 | 2 |
| `size.dock` | 2 | 3 | 0 | 2 | 1 |
| `size.shellNarrow` | 0 | 1 | 2 | 2 | 1 |
| `size.shellPhone` | 0 | 1 | 2 | 2 | 1 |
| `motion.spin` | 1 | 0 | 0 | 2 | 1 |
| `motion.sweep` | 2 | 1 | 0 | 3 | 1 |
| `motion.hintShow` | 1 | 0 | 0 | 1 | 2 |
| `motion.hintHide` | 1 | 0 | 0 | 1 | 1 |
| `motion.toast` | 1 | 0 | 0 | 2 | 2 |
| `motion.drawer` | 2 | 0 | 0 | 2 | 3 |
| `typography.tag` | 2 | 0 | 0 | 2 | 1 |
| `typography.dock` | 1 | 0 | 0 | 1 | 2 |
| `color.text.3` | 19 | 0 | 0 | 2 | 4 |

Outside the repository: `/Volumes/dev/Codeberg/BelType/studio-app` was searched for the same paths and custom properties (`.css`, `.ts`, `.js`, `.html`, `.json`, `.md`, not `node_modules/` or `dist/`): no reader; the one hit is the earlier audit itself (`notes/ui-giveback-map/tokens.md:73`). Other consumers: not checked. The `.figcraft` library file (a zip archive) and the variables in it: not checked; `specs.md:1023` says the `duration` tokens are not in it.


## G. Direct token reads in stylesheets (`t(insufferable.…)`)

Measured: every declaration value and at-rule prelude in `src/base.css`, `src/index.css`, `src/tokens.css` and `src/components/*.css` parsed with PostCSS and searched for `t(insufferable.…)`; comments do not count. 31 calls in 23 declarations (raw text count outside comments: 31). 28 read a role or scale (`ins.space/size/radius/border/color/motion/…`), 3 read an element's own token, 0 the palette.

| # | File:line | Path read | Kind | Property | Selector | Whole value |
|---|---|---|---|---|---|---|
| 1 | avatar.css:35 | `ins.space.2` | role/scale | `margin-inline-start` | `ul.avatars > li + li` | `calc(-1 * t(insufferable.ins.space.2))` |
| 2 | calendar.css:18 | `ins.space.2` | role/scale | `gap` | `insufferable-calendar > header` | `t(insufferable.ins.space.2)` |
| 3 | choice.css:31 | `ins.size.box` | role/scale | `background-size` | `input[type=checkbox][role=switch]` | `t(insufferable.ins.size.box) t(insufferable.ins.size.box)` |
| 4 | choice.css:31 | `ins.size.box` | role/scale | `background-size` | `input[type=checkbox][role=switch]` | `t(insufferable.ins.size.box) t(insufferable.ins.size.box)` |
| 5 | empty.css:26 | `ins.font.size.display` | role/scale | `font-size` | `:is(:is(section, div).empty) > insufferable-icon` | `t(insufferable.ins.font.size.display)` |
| 6 | meter.css:22 | `ins.meter.blockSize` | element token | `block-size` | `meter::-webkit-meter-bar` | `t(insufferable.ins.meter.blockSize)` |
| 7 | meter.css:30 | `ins.meter.blockSize` | element token | `block-size` | `meter::-webkit-meter-optimum-value, meter::-webkit-meter-suboptimum-value, meter::-webkit-meter-even-less-good-value` | `t(insufferable.ins.meter.blockSize)` |
| 8 | shell.css:118 | `ins.space.3` | role/scale | `inline-size` | `insufferable-splitter` | `t(insufferable.ins.space.3)` |
| 9 | shell.css:119 | `ins.space.3` | role/scale | `margin-inline` | `insufferable-splitter` | `calc(-1 * t(insufferable.ins.space.3))` |
| 10 | shell.css:130 | `ins.space.1` | role/scale | `inline-size` | `insufferable-splitter::before` | `t(insufferable.ins.space.1)` |
| 11 | shell.css:131 | `ins.size.control` | role/scale | `block-size` | `insufferable-splitter::before` | `t(insufferable.ins.size.control)` |
| 12 | shell.css:133 | `ins.radius.round` | role/scale | `border-radius` | `insufferable-splitter::before` | `t(insufferable.ins.radius.round)` |
| 13 | shell.css:138 | `ins.size.dock` | role/scale | `block-size` | `insufferable-splitter:is(:hover, :active, :focus-visible)::before` | `t(insufferable.ins.size.dock)` |
| 14 | shell.css:153 | `ins.space.3` | role/scale | `inset` | `insufferable-shell > aside.pane:popover-open` | `t(insufferable.ins.space.3)` |
| 15 | shell.css:154 | `ins.space.3` | role/scale | `inset-inline-start` | `insufferable-shell > aside.pane:popover-open` | `calc(2 * t(insufferable.ins.space.3) + t(insufferable.ins.size.dock) + 2 * t(insufferable.ins.space.1) + 2 * t(insufferable.ins.border.1))` |
| 16 | shell.css:154 | `ins.size.dock` | role/scale | `inset-inline-start` | `insufferable-shell > aside.pane:popover-open` | `calc(2 * t(insufferable.ins.space.3) + t(insufferable.ins.size.dock) + 2 * t(insufferable.ins.space.1) + 2 * t(insufferable.ins.border.1))` |
| 17 | shell.css:154 | `ins.space.1` | role/scale | `inset-inline-start` | `insufferable-shell > aside.pane:popover-open` | `calc(2 * t(insufferable.ins.space.3) + t(insufferable.ins.size.dock) + 2 * t(insufferable.ins.space.1) + 2 * t(insufferable.ins.border.1))` |
| 18 | shell.css:154 | `ins.border.1` | role/scale | `inset-inline-start` | `insufferable-shell > aside.pane:popover-open` | `calc(2 * t(insufferable.ins.space.3) + t(insufferable.ins.size.dock) + 2 * t(insufferable.ins.space.1) + 2 * t(insufferable.ins.border.1))` |
| 19 | shell.css:168 | `ins.space.3` | role/scale | `inset-inline-end` | `insufferable-shell > main.pane ~ aside.pane:popover-open` | `calc(2 * t(insufferable.ins.space.3) + t(insufferable.ins.size.dock) + 2 * t(insufferable.ins.space.1) + 2 * t(insufferable.ins.border.1))` |
| 20 | shell.css:168 | `ins.size.dock` | role/scale | `inset-inline-end` | `insufferable-shell > main.pane ~ aside.pane:popover-open` | `calc(2 * t(insufferable.ins.space.3) + t(insufferable.ins.size.dock) + 2 * t(insufferable.ins.space.1) + 2 * t(insufferable.ins.border.1))` |
| 21 | shell.css:168 | `ins.space.1` | role/scale | `inset-inline-end` | `insufferable-shell > main.pane ~ aside.pane:popover-open` | `calc(2 * t(insufferable.ins.space.3) + t(insufferable.ins.size.dock) + 2 * t(insufferable.ins.space.1) + 2 * t(insufferable.ins.border.1))` |
| 22 | shell.css:168 | `ins.border.1` | role/scale | `inset-inline-end` | `insufferable-shell > main.pane ~ aside.pane:popover-open` | `calc(2 * t(insufferable.ins.space.3) + t(insufferable.ins.size.dock) + 2 * t(insufferable.ins.space.1) + 2 * t(insufferable.ins.border.1))` |
| 23 | slider.css:31 | `ins.size.dot` | role/scale | `margin-block-start` | `input[type=range]::-webkit-slider-thumb` | `calc((t(insufferable.ins.size.dot) - t(insufferable.ins.size.box)) / 2)` |
| 24 | slider.css:31 | `ins.size.box` | role/scale | `margin-block-start` | `input[type=range]::-webkit-slider-thumb` | `calc((t(insufferable.ins.size.dot) - t(insufferable.ins.size.box)) / 2)` |
| 25 | table.css:47 | `ins.color.surface` | role/scale | `background-color` | `insufferable-table thead th` | `t(insufferable.ins.color.surface)` |
| 26 | table.css:65 | `ins.font.family.icon` | role/scale | `font-family` | `insufferable-table th[aria-sort] > button::after` | `t(insufferable.ins.font.family.icon)` |
| 27 | tabs.css:17 | `ins.border.1` | role/scale | `margin` | `insufferable-tabs > button` | `0 0 calc(-1 * t(insufferable.ins.border.1))` |
| 28 | toast.css:23 | `ins.toasts.insetInlineEnd` | element token | `max-inline-size` | `.toasts` | `calc(100vw - 2 * t(insufferable.ins.toasts.insetInlineEnd))` |
| 29 | toast.css:44 | `ins.space.2` | role/scale | `translate` | `@starting-style  { .toast }` | `0 t(insufferable.ins.space.2)` |
| 30 | tree.css:28 | `ins.space.2` | role/scale | `margin-inline-start` | `insufferable-tree ul ul` | `calc(t(insufferable.ins.space.2) + 0.5em)` |
| 31 | tree.css:54 | `ins.font.family.icon` | role/scale | `font-family` | `insufferable-tree li[role=treeitem] > span::before` | `t(insufferable.ins.font.family.icon)` |

By path:

| Path | Calls | Where |
|---|---|---|
| `ins.border.1` | 3 | shell.css:154, shell.css:168, tabs.css:17 |
| `ins.color.surface` | 1 | table.css:47 |
| `ins.font.family.icon` | 2 | table.css:65, tree.css:54 |
| `ins.font.size.display` | 1 | empty.css:26 |
| `ins.meter.blockSize` | 2 | meter.css:22, meter.css:30 |
| `ins.radius.round` | 1 | shell.css:133 |
| `ins.size.box` | 3 | choice.css:31, choice.css:31, slider.css:31 |
| `ins.size.control` | 1 | shell.css:131 |
| `ins.size.dock` | 3 | shell.css:138, shell.css:154, shell.css:168 |
| `ins.size.dot` | 1 | slider.css:31 |
| `ins.space.1` | 3 | shell.css:130, shell.css:154, shell.css:168 |
| `ins.space.2` | 4 | avatar.css:35, calendar.css:18, toast.css:44, tree.css:28 |
| `ins.space.3` | 5 | shell.css:118, shell.css:119, shell.css:153, shell.css:154, shell.css:168 |
| `ins.toasts.insetInlineEnd` | 1 | toast.css:23 |

## H. Raw values in `src/components/*.css`

Measured: every declaration of the 39 stylesheets in `src/components/` parsed with PostCSS; `t(…)` and `var(…)` taken out of the value, then what is left searched for numbers with or without a unit, easing keywords and functions, and colours (hex, functions, named and system colours, `transparent`, `currentColor`); at-rule preludes with a number too (none found). 173 declarations hold a literal: 83 are a bare `0` on a box property (first table, every site), 90 are listed one by one. Judged "should be a token": 14. Not searched: `src/base.css`, `src/index.css`, `src/tokens.css`; keyword values that are not a length, time, opacity, easing or colour (third table gives the ones met on the way).

| Property | Count | Judgement | Every site |
|---|---|---|---|
| `margin: 0` | 38 | geometry: a reset of the browser's or the parent group's own | avatar.css:26, breadcrumb.css:15, button.css:21, calendar.css:26, calendar.css:52, card.css:16, chips.css:13, chips.css:29, choice.css:19, choice.css:27, choices.css:11, combobox.css:19, dialog.css:24, dialog.css:34, empty.css:18, field.css:15, log.css:11, menu.css:11, menu.css:32, pagination.css:15, pagination.css:25, popover.css:14, popover.css:19, properties.css:21, properties.css:44, properties.css:73, segmented.css:15, segmented.css:41, shell.css:58, shell.css:74, shell.css:80, shell.css:157, slider.css:14, table.css:54, tabs.css:31, toast.css:39, tooltip.css:13, tree.css:21 |
| `border: 0` | 16 | geometry: a reset of the browser's or the parent group's own | calendar.css:38, callout.css:11, chips.css:31, choices.css:13, divider.css:7, menu.css:33, meter.css:18, meter.css:23, pagination.css:27, progress.css:19, properties.css:23, slider.css:29, slider.css:36, table.css:56, tabs.css:18, tooltip.css:14 |
| `padding: 0` | 13 | geometry: a reset of the browser's or the parent group's own | avatar.css:27, breadcrumb.css:16, calendar.css:37, calendar.css:53, chips.css:14, chips.css:30, choices.css:12, log.css:12, pagination.css:16, properties.css:22, properties.css:27, table.css:55, tree.css:22 |
| `margin-inline: 0` | 4 | geometry: a reset of the browser's or the parent group's own | combobox.css:41, menu.css:25, popover.css:32, tooltip.css:23 |
| `min-inline-size: 0` | 3 | geometry: a reset of the browser's or the parent group's own | properties.css:56, shell.css:28, tree.css:74 |
| `padding-block: 0` | 2 | geometry: a reset of the browser's or the parent group's own | button.css:22, pagination.css:26 |
| `margin-block-start: 0` | 1 | geometry: a reset of the browser's or the parent group's own | callout.css:16 |
| `margin-block-end: 0` | 1 | geometry: a reset of the browser's or the parent group's own | callout.css:20 |
| `min-block-size: 0` | 1 | geometry: a reset of the browser's or the parent group's own | chips.css:28 |
| `inset-block: 0` | 1 | geometry: a reset of the browser's or the parent group's own | drawer.css:12 |
| `margin-block: 0` | 1 | geometry: a reset of the browser's or the parent group's own | drawer.css:16 |
| `inset: 0` | 1 | geometry: a reset of the browser's or the parent group's own | segmented.css:40 |
| `inset-block-start: 0` | 1 | geometry: a reset of the browser's or the parent group's own | table.css:46 |

| File:line | Declaration | Judgement | Why | Selector |
|---|---|---|---|---|
| avatar.css:35 | `margin-inline-start: calc(-1 * t(space.2))` | geometry | a multiplier on tokens | `ul.avatars > li + li` |
| breadcrumb.css:28 | `line-height: 1` | **should be a token** | `ins.font.lineHeight.tight` (= 1) exists | `ol.breadcrumb > li:not(:last-child)::after` |
| breadcrumb.css:33 | `scale: -1 1` | geometry | the mirror for right-to-left | `ol.breadcrumb > li:not(:last-child):dir(rtl)::after` |
| calendar.css:22 | `scale: -1 1` | geometry | the mirror for right-to-left | `insufferable-calendar > header > button > insufferable-icon:dir(rtl)` |
| calendar.css:33 | `inline-size: 100%` | geometry | the whole of its container | `insufferable-calendar table` |
| choice.css:30 | `background-image: radial-gradient(circle closest-side, currentColor 75%, transparent calc(75% + 1px))` | geometry | a shape drawn in the element's own colour (`currentColor`, `transparent` and the stops) | `input[type=checkbox][role=switch]` |
| choice.css:41 | `scale: -1 1` | geometry | the mirror for right-to-left | `input[type=checkbox][role=switch]:dir(rtl)` |
| choices.css:18 | `grid-template-columns: auto 1fr auto` | geometry | tracks and shares of a layout | `fieldset.choices > label` |
| combobox.css:48 | `inline-size: 1px` | geometry | the visually-hidden pattern | `insufferable-combobox > [role=status]` |
| combobox.css:49 | `block-size: 1px` | geometry | the visually-hidden pattern | `insufferable-combobox > [role=status]` |
| combobox.css:51 | `clip-path: inset(50%)` | geometry | the visually-hidden pattern | `insufferable-combobox > [role=status]` |
| drawer.css:13 | `block-size: 100%` | geometry | the whole of its container | `dialog.drawer` |
| drawer.css:14 | `max-block-size: 100%` | geometry | the whole of its container | `dialog.drawer` |
| drawer.css:15 | `max-inline-size: 100%` | geometry | the whole of its container | `dialog.drawer` |
| drawer.css:17 | `margin-inline: auto 0` | geometry | pinning to an edge | `dialog.drawer` |
| drawer.css:20 | `border-width: 0` | geometry | takes off the dialog's border, which the drawer's tokens put back on one side (E1: that token is the literal `0px`) | `dialog.drawer` |
| drawer.css:21 | `border-radius: 0` | **should be a token** | spec 002 proposes `radius.0` | `dialog.drawer` |
| drawer.css:22 | `translate: 0 0` | geometry | the whole of itself, off its edge, or back | `dialog.drawer` |
| drawer.css:28 | `margin-inline: 0 auto` | geometry | pinning to an edge | `dialog.drawer.start` |
| drawer.css:37 | `translate: 100% 0` | geometry | the whole of itself, off its edge, or back | `dialog.drawer:not([open])` |
| drawer.css:41 | `translate: -100% 0` | geometry | the whole of itself, off its edge, or back | `dialog.drawer.start:not([open])` |
| drawer.css:45 | `translate: -100% 0` | geometry | the whole of itself, off its edge, or back | `dialog.drawer:dir(rtl):not([open])` |
| drawer.css:49 | `translate: 100% 0` | geometry | the whole of itself, off its edge, or back | `dialog.drawer.start:dir(rtl):not([open])` |
| drawer.css:54 | `translate: 100% 0` | geometry | the whole of itself, off its edge, or back | `@starting-style { dialog.drawer[open] }` |
| drawer.css:58 | `translate: -100% 0` | geometry | the whole of itself, off its edge, or back | `@starting-style { dialog.drawer.start[open] }` |
| drawer.css:62 | `translate: -100% 0` | geometry | the whole of itself, off its edge, or back | `@starting-style { dialog.drawer:dir(rtl)[open] }` |
| drawer.css:66 | `translate: 100% 0` | geometry | the whole of itself, off its edge, or back | `@starting-style { dialog.drawer.start:dir(rtl)[open] }` |
| drawer.css:77 | `background-color: transparent` | **should be a token** | `ins.color.clear` exists | `dialog.drawer:not([open])::backdrop` |
| drawer.css:82 | `background-color: transparent` | **should be a token** | `ins.color.clear` exists | `@starting-style { dialog.drawer[open]::backdrop }` |
| icon.css:15 | `inline-size: 1em` | geometry | as large as the type it sits in | `insufferable-icon` |
| icon.css:16 | `block-size: 1em` | geometry | as large as the type it sits in | `insufferable-icon` |
| log.css:9 | `grid-template-columns: auto auto 1fr` | geometry | tracks and shares of a layout | `ol.log` |
| log.css:18 | `grid-column: 1 / -1` | geometry | tracks and shares of a layout | `ol.log > li` |
| meter.css:16 | `inline-size: 100%` | geometry | the whole of its container | `meter` |
| progress.css:17 | `inline-size: 100%` | geometry | the whole of its container | `progress:not(.spinner)` |
| progress.css:35 | `background-image: linear-gradient(90deg, transparent, currentColor, transparent)` | geometry | a shape drawn in the element's own colour (`currentColor`, `transparent` and the stops) | `progress:not(.spinner):indeterminate` |
| progress.css:36 | `background-size: 40% 100%` | geometry | the travelling light: its width and where it starts, ends and rests | `progress:not(.spinner):indeterminate` |
| progress.css:39 | `animation-timing-function: linear` | geometry | a loop at constant speed | `progress:not(.spinner):indeterminate` |
| progress.css:53 | `animation-timing-function: linear` | geometry | a loop at constant speed | `progress.spinner` |
| progress.css:68 | `background-position: -67% 0` | geometry | the travelling light: its width and where it starts, ends and rests | `@keyframes ins-sweep { from }` |
| progress.css:69 | `background-position: 167% 0` | geometry | the travelling light: its width and where it starts, ends and rests | `@keyframes ins-sweep { to }` |
| progress.css:73 | `rotate: 1turn` | geometry | a turn | `@keyframes ins-spin { to }` |
| progress.css:79 | `background-position: 50% 0` | geometry | the travelling light: its width and where it starts, ends and rests | `@media (prefers-reduced-motion: reduce) { progress:indeterminate }` |
| properties.css:19 | `grid-template-columns: auto auto 1fr auto auto` | geometry | tracks and shares of a layout | `fieldset.properties` |
| properties.css:33 | `grid-column: 1 / -1` | geometry | tracks and shares of a layout | `fieldset.properties > div.property` |
| properties.css:45 | `border-radius: 50%` | **should be a token** | `ins.radius.round` exists | `fieldset.properties > div.property > input[type=checkbox]` |
| properties.css:47 | `background-image: radial-gradient(circle closest-side, transparent 40%, currentColor calc(40% + 0.5px) 60%, transparent calc(60% + 0.5px))` | geometry | a shape drawn in the element's own colour (`currentColor`, `transparent` and the stops) | `fieldset.properties > div.property > input[type=checkbox]` |
| properties.css:51 | `background-image: radial-gradient(circle closest-side, currentColor 60%, transparent calc(60% + 0.5px))` | geometry | a shape drawn in the element's own colour (`currentColor`, `transparent` and the stops) | `fieldset.properties > div.property > input[type=checkbox]:checked` |
| properties.css:60 | `grid-column: -2` | geometry | tracks and shares of a layout | `fieldset.properties > div.property > button` |
| properties.css:69 | `grid-column: 1 / -1` | geometry | tracks and shares of a layout | `fieldset.properties > div.property > :is([role=note], [role=alert])` |
| segmented.css:23 | `inline-size: 1px` | geometry | the visually-hidden pattern | `fieldset.segmented > legend` |
| segmented.css:24 | `block-size: 1px` | geometry | the visually-hidden pattern | `fieldset.segmented > legend` |
| segmented.css:26 | `clip-path: inset(50%)` | geometry | the visually-hidden pattern | `fieldset.segmented > legend` |
| segmented.css:43 | `opacity: 0` | geometry | fully hidden (an input under its label; the state a toast starts from) | `fieldset.segmented > label > input` |
| shell.css:23 | `min-block-size: 100%` | geometry | the whole of its container | `insufferable-shell` |
| shell.css:27 | `flex: 1` | geometry | tracks and shares of a layout | `insufferable-shell > main.pane` |
| shell.css:100 | `inset-block-start: 25%` | **should be a token** | where the news dot sits on a dock button: a choice, derived from nothing | `insufferable-toolbar.dock > button > small.status` |
| shell.css:101 | `inset-inline-end: 25%` | **should be a token** | the same | `insufferable-toolbar.dock > button > small.status` |
| shell.css:119 | `margin-inline: calc(-1 * t(space.3))` | geometry | a multiplier on tokens | `insufferable-splitter` |
| shell.css:128 | `inset-block-start: 50%` | geometry | centring | `insufferable-splitter::before` |
| shell.css:129 | `inset-inline-start: 50%` | geometry | centring | `insufferable-splitter::before` |
| shell.css:132 | `translate: -50% -50%` | geometry | centring | `insufferable-splitter::before` |
| shell.css:134 | `background-color: currentColor` | geometry | the element's own colour, which a token sets | `insufferable-splitter::before` |
| shell.css:154 | `inset-inline-start: calc(2 * t(space.3) + t(size.dock) + 2 * t(space.1) + 2 * t(border.1))` | geometry | a multiplier on tokens | `insufferable-shell > aside.pane:popover-open` |
| shell.css:168 | `inset-inline-end: calc(2 * t(space.3) + t(size.dock) + 2 * t(space.1) + 2 * t(border.1))` | geometry | a multiplier on tokens | `insufferable-shell > main.pane ~ aside.pane:popover-open` |
| shell.css:172 | `inset: auto 0 0` | geometry | pinning to an edge | `insufferable-shell:state(phone) > aside.pane:popover-open` |
| shell.css:174 | `max-block-size: 85dvh` | **should be a token** | how tall the phone sheet may grow: a choice, no role holds it | `insufferable-shell:state(phone) > aside.pane:popover-open` |
| shell.css:175 | `border-end-start-radius: 0` | **should be a token** | spec 002 proposes `radius.0` | `insufferable-shell:state(phone) > aside.pane:popover-open` |
| shell.css:176 | `border-end-end-radius: 0` | **should be a token** | spec 002 proposes `radius.0` | `insufferable-shell:state(phone) > aside.pane:popover-open` |
| skeleton.css:13 | `inline-size: 100%` | geometry | the whole of its container | `:is(div, span).skeleton` |
| skeleton.css:15 | `animation-timing-function: ease-in-out` | **should be a token** | an easing; spec 002 proposes `motion.ease` | `:is(div, span).skeleton` |
| skeleton.css:26 | `opacity: 0.5` | **should be a token** | how far the pulse dims: a choice, no role holds it | `@keyframes ins-pulse { 50% }` |
| slider.css:13 | `inline-size: 100%` | geometry | the whole of its container | `input[type=range]` |
| slider.css:30 | `background-color: currentColor` | geometry | the element's own colour, which a token sets | `input[type=range]::-webkit-slider-thumb` |
| slider.css:31 | `margin-block-start: calc((t(size.dot) - t(size.box)) / 2)` | geometry | a multiplier on tokens | `input[type=range]::-webkit-slider-thumb` |
| slider.css:37 | `background-color: currentColor` | geometry | the element's own colour, which a token sets | `input[type=range]::-moz-range-thumb` |
| status.css:17 | `text-indent: 100%` | geometry | pushes the word out of the dot | `small.status` |
| status.css:22 | `clip-path: polygon(50% 0, 100% 100%, 0 100%)` | geometry | a triangle | `small.status.warn` |
| table.css:41 | `inline-size: 100%` | geometry | the whole of its container | `insufferable-table table` |
| table.css:66 | `line-height: 1` | **should be a token** | `ins.font.lineHeight.tight` (= 1) exists | `insufferable-table th[aria-sort] > button::after` |
| tabs.css:17 | `margin: 0 0 calc(-1 * t(border.1))` | geometry | a reset and a multiplier on a token | `insufferable-tabs > button` |
| toast.css:23 | `max-inline-size: calc(100vw - 2 * t(toasts.insetInlineEnd))` | geometry | the viewport, as a bound | `.toasts` |
| toast.css:38 | `flex: 1` | geometry | tracks and shares of a layout | `.toast > p` |
| toast.css:43 | `opacity: 0` | geometry | fully hidden (an input under its label; the state a toast starts from) | `@starting-style { .toast }` |
| toast.css:44 | `translate: 0 t(space.2)` | geometry | no shift on one axis | `@starting-style { .toast }` |
| tree.css:28 | `margin-inline-start: calc(t(space.2) + 0.5em)` | geometry | half the chevron's width, by its comment; it repeats by hand the `1em` of tree.css:53 | `insufferable-tree ul ul` |
| tree.css:53 | `inline-size: 1em` | geometry | as large as the type it sits in | `insufferable-tree li[role=treeitem] > span::before` |
| tree.css:55 | `line-height: 1` | **should be a token** | `ins.font.lineHeight.tight` (= 1) exists | `insufferable-tree li[role=treeitem] > span::before` |
| tree.css:65 | `rotate: 90deg` | geometry | a turn | `insufferable-tree li[role=treeitem][aria-expanded=true] > span::before` |
| tree.css:69 | `scale: -1 1` | geometry | the mirror for right-to-left | `insufferable-tree li[role=treeitem]:dir(rtl) > span::before` |

Raw, but not of the kinds asked for (found by reading, not by the search above; not a complete list of keyword values):

| What | Where |
|---|---|
| Icon code points in `content` | breadcrumb.css:27 `'\ea61'`, table.css:64 `'\eb1d'`, table.css:71 `'\ea25'`, table.css:75 `'\ea16'`, tree.css:61 `'\ea61'` |
| `text-transform: uppercase` | shell.css:75, tag.css:9 (the two readers of `ins.typography.tag`) |
| Transitions with no timing function, so the browser's `ease` | drawer.css:23 (`translate`), drawer.css:71 (`background-color`), toast.css:34 (`opacity, translate`); no `transition-timing-function` is declared anywhere in `src/` |

## I. The focus ring

Measured: every element token keyed `outlineColor`, `outlineWidth` or `outlineOffset` (35, 17 and 17), grouped by the group that holds it. 17 groups hold the width and the offset; the other 18 are part groups that only re-point `outlineColor`.

| File:line | Group | `outlineColor` at rest | `outlineWidth` | `outlineOffset` | Parts that re-point `outlineColor` (value) |
|---|---|---|---|---|---|
| link:3 | `ins.link` | `color.clear` | `border.2` | `border.outset` | `focus` → `color.accent` |
| table:60 | `ins.tableSort` | `color.clear` | `border.2` | `border.outset` | `focus` → `color.accent` |
| tabs:17 | `ins.tabs.tab` | `color.clear` | `border.2` | `border.inset` | `focus` → `color.accent` |
| disclosure:31 | `ins.disclosure.summary` | `color.clear` | `border.2` | `border.inset` | `focus` → `color.accent` |
| button:3 | `ins.button` | `color.clear` | `border.2` | `border.outset` | `focus` → `color.accent` |
| field:18 | `ins.field` | `color.clear` | `border.2` | `border.outset` | `focus` → `color.accent` |
| listbox:5 | `ins.listbox.option` | `color.clear` | `border.2` | `border.inset` | `selected.focus` → `color.onAccent`<br>`focus` → `color.accent` |
| choice:35 | `ins.checkbox` | `color.clear` | `border.2` | `border.outset` | `focus` → `color.accent` |
| choice:68 | `ins.switch` | `color.clear` | `border.2` | `border.outset` | `focus` → `color.accent` |
| segmented:3 | `ins.segmented` | `color.clear` | `border.2` | `border.outset` | `focus` → `color.accent` |
| menu:37 | `ins.menu.item` | `color.clear` | `border.2` | `border.inset` | `focus` → `color.accent` |
| chips:46 | `ins.chips.chip.remove` | `color.clear` | `border.2` | `border.inset` | `focus` → `color.accent` |
| properties:38 | `ins.properties.mark` | `color.clear` | `border.2` | `border.outset` | `focus` → `color.accent` |
| tree:20 | `ins.tree.row` | `color.clear` | `border.2` | `border.inset` | `focus` → `color.accent` |
| slider:3 | `ins.slider` | `color.clear` | `border.2` | `border.outset` | `focus` → `color.accent` |
| pagination:14 | `ins.paginationItem` | `color.clear` | `border.2` | `border.outset` | `focus` → `color.accent` |
| calendar:40 | `ins.calendarDay` | `color.clear` | `border.2` | `border.inset` | `focus` → `color.accent` |

Outline tokens outside those groups: none.

| Offset | Count | Groups |
|---|---|---|
| `border.inset` (-2px) | 7 | `ins.tabs.tab`, `ins.disclosure.summary`, `ins.listbox.option`, `ins.menu.item`, `ins.chips.chip.remove`, `ins.tree.row`, `ins.calendarDay` |
| `border.outset` (2px) | 10 | `ins.link`, `ins.tableSort`, `ins.button`, `ins.field`, `ins.checkbox`, `ins.switch`, `ins.segmented`, `ins.properties.mark`, `ins.slider`, `ins.paginationItem` |

`outlineWidth` values: `border.2` × 17. `outlineColor` at rest: `color.clear` × 17. In a part: `color.accent` × 17, `color.onAccent` × 1.

Every token under a `focus` part (19), to show focus marks that are not an outline:

| File:line | Path | Reads |
|---|---|---|
| link:40 | `ins.link.focus.outlineColor` | `color.accent` |
| table:108 | `ins.tableSort.focus.outlineColor` | `color.accent` |
| tabs:71 | `ins.tabs.tab.focus.outlineColor` | `color.accent` |
| disclosure:59 | `ins.disclosure.summary.focus.outlineColor` | `color.accent` |
| button:70 | `ins.button.focus.outlineColor` | `color.accent` |
| field:71 | `ins.field.focus.outlineColor` | `color.accent` |
| listbox:61 | `ins.listbox.option.selected.focus.outlineColor` | `color.onAccent` |
| listbox:78 | `ins.listbox.option.focus.outlineColor` | `color.accent` |
| choice:62 | `ins.checkbox.focus.outlineColor` | `color.accent` |
| choice:121 | `ins.switch.focus.outlineColor` | `color.accent` |
| segmented:49 | `ins.segmented.focus.outlineColor` | `color.accent` |
| menu:88 | `ins.menu.item.focus.outlineColor` | `color.accent` |
| chips:100 | `ins.chips.chip.remove.focus.outlineColor` | `color.accent` |
| properties:82 | `ins.properties.mark.focus.outlineColor` | `color.accent` |
| tree:95 | `ins.tree.row.focus.outlineColor` | `color.accent` |
| shell:260 | `ins.splitter.focus.color` | `color.accent` |
| slider:36 | `ins.slider.focus.outlineColor` | `color.accent` |
| pagination:65 | `ins.paginationItem.focus.outlineColor` | `color.accent` |
| calendar:113 | `ins.calendarDay.focus.outlineColor` | `color.accent` |

Outline declarations written in `src/components/*.css` (19): button.css:24 `outline-style: solid;`, calendar.css:55 `outline-style: solid;`, chips.css:32 `outline-style: solid;`, choice.css:20 `outline-style: solid;`, choice.css:29 `outline-style: solid;`, disclosure.css:18 `outline-style: solid;`, field.css:17 `outline-style: solid;`, link.css:12 `outline-style: solid;`, listbox.css:16 `outline-style: solid;`, menu.css:34 `outline-style: solid;`, pagination.css:28 `outline-style: solid;`, properties.css:46 `outline-style: solid;`, segmented.css:18 `outline-style: solid;`, shell.css:120 `outline: none;`, slider.css:16 `outline-style: solid;`, table.css:57 `outline-style: solid;`, tabs.css:20 `outline-style: solid;`, tree.css:34 `outline: none;`, tree.css:45 `outline-style: solid;`.

## J. Hover and pressed grounds today

Measured: every element token whose path passes through a part named `hover` (`:hover`) or `active` (`:active`) and whose key is `backgroundColor` (33; no token is keyed `background`). "At rest" is the same path with the `hover`/`active` segment removed (its twin), when that token exists. The vocabulary's `pressed` is `[aria-pressed=true]`, a toggle state, not the pointer's press; it is listed second.

| File:line | Path | State | Reads | Twin without the pointer part reads |
|---|---|---|---|---|
| tabs:124 | `ins.tabs.pill.tab.selected.hover.backgroundColor` | hover on selected | `color.accentTint` | `color.accentTint` |
| tabs:141 | `ins.tabs.pill.tab.hover.backgroundColor` | hover | `color.fill` | `color.clear` |
| button:50 | `ins.button.hover.backgroundColor` | hover | `color.fill` | `color.surface` |
| button:60 | `ins.button.active.backgroundColor` | active | `color.line` | `color.surface` |
| button:103 | `ins.button.solid.hover.backgroundColor` | hover on solid | `color.accentStrong` | `color.accent` |
| button:113 | `ins.button.solid.active.backgroundColor` | active on solid | `color.accentDeep` | `color.accent` |
| button:147 | `ins.button.plain.hover.backgroundColor` | hover on plain | `color.fill` | `color.clear` |
| button:157 | `ins.button.plain.active.backgroundColor` | active on plain | `color.line` | `color.clear` |
| button:195 | `ins.button.pressed.hover.backgroundColor` | hover on pressed | `color.accentStrong` | `color.accent` |
| button:205 | `ins.button.pressed.active.backgroundColor` | active on pressed | `color.accentDeep` | `color.accent` |
| listbox:40 | `ins.listbox.option.hover.backgroundColor` | hover | `color.fill` | `color.clear` |
| listbox:55 | `ins.listbox.option.selected.hover.backgroundColor` | hover on selected | `color.accentStrong` | `color.accent` |
| segmented:87 | `ins.segmented.option.hover.backgroundColor` | hover | `color.fill` | `color.clear` |
| segmented:93 | `ins.segmented.option.active.backgroundColor` | active | `color.line` | `color.clear` |
| segmented:108 | `ins.segmented.option.selected.hover.backgroundColor` | hover on selected | `color.accentStrong` | `color.accent` |
| segmented:114 | `ins.segmented.option.selected.active.backgroundColor` | active on selected | `color.accentDeep` | `color.accent` |
| menu:76 | `ins.menu.item.hover.backgroundColor` | hover | `color.fill` | `color.clear` |
| menu:82 | `ins.menu.item.active.backgroundColor` | active | `color.line` | `color.clear` |
| chips:84 | `ins.chips.chip.remove.hover.backgroundColor` | hover | `color.line` | `color.clear` |
| chips:94 | `ins.chips.chip.remove.active.backgroundColor` | active | `color.lineStrong` | `color.clear` |
| choices:54 | `ins.choices.option.hover.backgroundColor` | hover | `color.fill` | `color.clear` |
| choices:65 | `ins.choices.option.selected.hover.backgroundColor` | hover on selected | `color.accentTint` | `color.accentTint` |
| tree:77 | `ins.tree.row.hover.backgroundColor` | hover | `color.fill` | `color.clear` |
| tree:88 | `ins.tree.row.selected.hover.backgroundColor` | hover on selected | `color.accentTint` | `color.accentTint` |
| shell:210 | `ins.dock.button.hover.backgroundColor` | hover | `color.fill` | `color.clear` |
| shell:233 | `ins.dock.button.open.hover.backgroundColor` | hover on open | `color.accentTint` | `color.accentTint` |
| pagination:53 | `ins.paginationItem.hover.backgroundColor` | hover | `color.fill` | `color.clear` |
| pagination:59 | `ins.paginationItem.active.backgroundColor` | active | `color.line` | `color.clear` |
| calendar:101 | `ins.calendarDay.hover.backgroundColor` | hover | `color.fill` | `color.clear` |
| calendar:107 | `ins.calendarDay.active.backgroundColor` | active | `color.line` | `color.clear` |
| calendar:134 | `ins.calendarDay.selected.hover.backgroundColor` | hover on selected | `color.accentStrong` | `color.accent` |
| combobox:65 | `ins.comboboxOption.hover.backgroundColor` | hover | `color.fill` | `color.clear` |
| combobox:80 | `ins.comboboxOption.selected.hover.backgroundColor` | hover on selected | `color.accentStrong` | `color.accent` |

By role:

| Pointer part | On | Role read | Count | Components |
|---|---|---|---|---|
| active | on plain | `color.line` | 1 | button |
| active | on pressed | `color.accentDeep` | 1 | button |
| active | on selected | `color.accentDeep` | 1 | segmented.option |
| active | on solid | `color.accentDeep` | 1 | button |
| active | plain | `color.lineStrong` | 1 | chips.chip.remove |
| active | plain | `color.line` | 5 | button, segmented.option, menu.item, paginationItem, calendarDay |
| hover | on open | `color.accentTint` | 1 | dock.button |
| hover | on plain | `color.fill` | 1 | button |
| hover | on pressed | `color.accentStrong` | 1 | button |
| hover | on selected | `color.accentStrong` | 4 | listbox.option, segmented.option, calendarDay, comboboxOption |
| hover | on selected | `color.accentTint` | 3 | tabs.pill.tab, choices.option, tree.row |
| hover | on solid | `color.accentStrong` | 1 | button |
| hover | plain | `color.fill` | 11 | tabs.pill.tab, button, listbox.option, segmented.option, menu.item, choices.option, tree.row, dock.button, paginationItem, calendarDay, comboboxOption |
| hover | plain | `color.line` | 1 | chips.chip.remove |

Tokens under `hover` or `active` that are not a background (21):

| File:line | Path | Reads |
|---|---|---|
| link:30 | `ins.link.hover.color` | `color.accentStrong` |
| link:34 | `ins.link.hover.textDecorationThickness` | `border.2` |
| table:102 | `ins.tableSort.hover.color` | `color.text.1` |
| tabs:65 | `ins.tabs.tab.hover.color` | `color.text.1` |
| disclosure:53 | `ins.disclosure.summary.hover.color` | `color.accent` |
| button:54 | `ins.button.hover.borderColor` | `color.lineStrong` |
| button:64 | `ins.button.active.borderColor` | `color.lineStrong` |
| button:107 | `ins.button.solid.hover.borderColor` | `color.accentStrong` |
| button:117 | `ins.button.solid.active.borderColor` | `color.accentDeep` |
| button:151 | `ins.button.plain.hover.borderColor` | `color.clear` |
| button:161 | `ins.button.plain.active.borderColor` | `color.clear` |
| button:199 | `ins.button.pressed.hover.borderColor` | `color.accentStrong` |
| button:209 | `ins.button.pressed.active.borderColor` | `color.accentDeep` |
| chips:80 | `ins.chips.chip.remove.hover.color` | `color.text.1` |
| chips:90 | `ins.chips.chip.remove.active.color` | `color.text.1` |
| shell:206 | `ins.dock.button.hover.color` | `color.text.1` |
| shell:214 | `ins.dock.button.hover.borderColor` | `color.clear` |
| shell:229 | `ins.dock.button.open.hover.color` | `color.accent` |
| shell:248 | `ins.splitter.hover.color` | `color.text.2` |
| shell:254 | `ins.splitter.active.color` | `color.accent` |
| slider:30 | `ins.slider.hover.color` | `color.accentStrong` |

Components with a `hover` part and no `active` part: `ins.link`, `ins.tableSort`, `ins.tabs.tab`, `ins.tabs.pill.tab`, `ins.disclosure.summary`, `ins.listbox.option`, `ins.choices.option`, `ins.tree.row`, `ins.dock.button`, `ins.slider`, `ins.comboboxOption`. With both: `ins.button`, `ins.segmented.option`, `ins.menu.item`, `ins.chips.chip.remove`, `ins.splitter`, `ins.paginationItem`, `ins.calendarDay`. With `active` only: none.

Backgrounds under the toggle part `pressed` (`[aria-pressed=true]`) (4):

| File:line | Path | Reads |
|---|---|---|
| button:186 | `ins.button.pressed.backgroundColor` | `color.accent` |
| button:195 | `ins.button.pressed.hover.backgroundColor` | `color.accentStrong` |
| button:205 | `ins.button.pressed.active.backgroundColor` | `color.accentDeep` |
| button:219 | `ins.button.pressed.disabled.backgroundColor` | `color.line` |

## K. Custom properties declared and read by no `var()`

Measured: `dist/insufferable.css` (built 2026-12-18T10:31Z, newer than every token file and stylesheet: true) parsed with PostCSS; "declared" is every distinct custom property name on the left of a declaration (918: 850 public, 68 private `--_…` written inside component rules); "read" is every name inside `var(` in the dist, in `src/**/*.ts` (17 files) and in `dev/` (42 files). Unread: 54. The last column says where a name is written some other way in `src/**/*.ts` or `dev/` (not through `var()`).

### quanta (8)

| Custom property | dist line | Declared as | Named otherwise in `src/**/*.ts` or `dev/` |
|---|---|---|---|
| `--ins-quanta-fi-3` | 110 | `0.1875rem` | no |
| `--ins-quanta-fi-89` | 117 | `5.5625rem` | no |
| `--ins-quanta-fi-144` | 118 | `9rem` | no |
| `--ins-quanta-fi-377` | 120 | `23.5625rem` | no |
| `--ins-quanta-lu-4` | 123 | `0.25rem` | no |
| `--ins-quanta-lu-7` | 124 | `0.4375rem` | no |
| `--ins-quanta-lu-76` | 129 | `4.75rem` | no |
| `--ins-quanta-lu-123` | 130 | `7.6875rem` | no |

### palette (33)

| Custom property | dist line | Declared as | Named otherwise in `src/**/*.ts` or `dev/` |
|---|---|---|---|
| `--palette-gray-200` | 902 | `#d0cecb` | no |
| `--palette-gray-300` | 903 | `#bbb9b6` | no |
| `--palette-gray-700` | 907 | `#585654` | no |
| `--palette-blue-50` | 912 | `#d7e9fc` | no |
| `--palette-blue-100` | 913 | `#bcd7f4` | no |
| `--palette-blue-500` | 917 | `#2d84cf` | no |
| `--palette-blue-950` | 922 | `#001226` | no |
| `--palette-red-50` | 924 | `#ffded9` | no |
| `--palette-red-100` | 925 | `#fcc5bc` | no |
| `--palette-red-200` | 926 | `#f9a89c` | no |
| `--palette-red-400` | 928 | `#e96858` | no |
| `--palette-red-500` | 929 | `#d94738` | no |
| `--palette-red-700` | 931 | `#971a12` | no |
| `--palette-red-800` | 932 | `#6a1812` | no |
| `--palette-red-950` | 934 | `#230705` | no |
| `--palette-green-25` | 935 | `#edfef0` | no |
| `--palette-green-50` | 936 | `#d5ead8` | no |
| `--palette-green-100` | 937 | `#b8d7bd` | no |
| `--palette-green-200` | 938 | `#95c49e` | no |
| `--palette-green-400` | 940 | `#479b5d` | no |
| `--palette-green-600` | 942 | `#006b2e` | no |
| `--palette-green-700` | 943 | `#005222` | no |
| `--palette-green-800` | 944 | `#003c17` | no |
| `--palette-green-900` | 945 | `#04280f` | no |
| `--palette-green-950` | 946 | `#001705` | no |
| `--palette-amber-50` | 948 | `#f1e0cd` | no |
| `--palette-amber-100` | 949 | `#e3c8ab` | no |
| `--palette-amber-200` | 950 | `#d5af82` | no |
| `--palette-amber-400` | 952 | `#b5771e` | no |
| `--palette-amber-600` | 954 | `#7b4c00` | no |
| `--palette-amber-700` | 955 | `#5f3a00` | no |
| `--palette-amber-800` | 956 | `#462900` | no |
| `--palette-amber-950` | 958 | `#1c0e00` | no |

### typography letter-spacing (9)

| Custom property | dist line | Declared as | Named otherwise in `src/**/*.ts` or `dev/` |
|---|---|---|---|
| `--ins-typography-body-letter-spacing` | 193 | `var(--ins-font-letter-spacing-normal)` | no |
| `--ins-typography-label-letter-spacing` | 195 | `var(--ins-font-letter-spacing-normal)` | no |
| `--ins-typography-icon-letter-spacing` | 197 | `var(--ins-font-letter-spacing-normal)` | no |
| `--ins-typography-display-letter-spacing` | 199 | `var(--ins-font-letter-spacing-tight)` | no |
| `--ins-typography-title-letter-spacing` | 201 | `var(--ins-font-letter-spacing-tight)` | no |
| `--ins-typography-heading-letter-spacing` | 203 | `var(--ins-font-letter-spacing-normal)` | no |
| `--ins-typography-small-letter-spacing` | 205 | `var(--ins-font-letter-spacing-normal)` | no |
| `--ins-typography-tag-letter-spacing` | 207 | `var(--ins-font-letter-spacing-wide)` | no |
| `--ins-typography-dock-letter-spacing` | 209 | `var(--ins-font-letter-spacing-normal)` | no |

### other (4)

| Custom property | dist line | Declared as | Named otherwise in `src/**/*.ts` or `dev/` |
|---|---|---|---|
| `--ins-border-icon` | 144 | `1.5px` | no |
| `--ins-size-shell-narrow` | 157 | `var(--ins-quanta-fi-987)` | src/components/shell.ts:60 |
| `--ins-size-shell-phone` | 158 | `var(--ins-quanta-fi-610)` | src/components/shell.ts:61 |
| `--ins-font-size-lg` | 178 | `var(--ins-quanta-lu-18)` | no |

## L. Descriptions

Measured: every file in `tokens/` that the resolver names (base set and both theme contexts). A leaf is an object with `$value`; a group is any other object on the way to one, the top-level `ins` or `palette` wrapper included, `$extensions` contents excluded.

| File | Leaves with `$description` | Leaves without | Groups with `$description` | Groups without |
|---|---|---|---|---|
| vocabulary | 0 | 0 | 1 | 0 |
| palette | 0 | 60 | 0 | 6 |
| scales | 16 | 46 | 2 | 8 |
| type | 16 | 14 | 1 | 7 |
| page | 0 | 12 | 7 | 1 |
| link | 0 | 9 | 1 | 3 |
| divider | 0 | 3 | 1 | 1 |
| table | 0 | 23 | 3 | 8 |
| callout | 0 | 10 | 1 | 3 |
| tabs | 0 | 32 | 2 | 12 |
| disclosure | 0 | 14 | 1 | 5 |
| icon | 0 | 1 | 1 | 1 |
| button | 0 | 50 | 2 | 17 |
| field | 0 | 21 | 2 | 5 |
| listbox | 0 | 18 | 2 | 8 |
| choice | 0 | 26 | 3 | 6 |
| segmented | 0 | 24 | 2 | 9 |
| dialog | 0 | 16 | 7 | 2 |
| menu | 0 | 24 | 3 | 5 |
| toolbar | 0 | 1 | 1 | 1 |
| count | 0 | 1 | 1 | 1 |
| tag | 0 | 5 | 1 | 1 |
| chips | 0 | 23 | 1 | 6 |
| choices | 0 | 16 | 3 | 6 |
| properties | 0 | 17 | 4 | 4 |
| status | 0 | 18 | 1 | 6 |
| log | 0 | 5 | 1 | 2 |
| tree | 0 | 18 | 4 | 5 |
| shell | 0 | 51 | 10 | 10 |
| progress | 0 | 7 | 3 | 1 |
| spinner | 0 | 7 | 1 | 1 |
| meter | 0 | 9 | 4 | 1 |
| slider | 0 | 15 | 3 | 4 |
| breadcrumb | 0 | 7 | 3 | 1 |
| pagination | 0 | 18 | 2 | 6 |
| card | 0 | 7 | 1 | 1 |
| tooltip | 0 | 10 | 2 | 1 |
| toast | 0 | 17 | 2 | 2 |
| popover | 0 | 10 | 1 | 1 |
| avatar | 0 | 8 | 2 | 1 |
| skeleton | 0 | 7 | 1 | 2 |
| empty | 0 | 7 | 2 | 1 |
| drawer | 0 | 13 | 1 | 3 |
| calendar | 0 | 27 | 4 | 8 |
| combobox | 0 | 23 | 3 | 5 |
| theme.light | 17 | 5 | 0 | 3 |
| theme.dark | 17 | 5 | 0 | 3 |
| **all 47 files** | 66 | 760 | 104 | 194 |
| **the 40 element files** | 0 | 618 | 93 | 166 |

Groups without a description in the element files (166, the `ins` wrapper counted once per file): `ins.link.hover`, `ins.link.focus`, `ins.table.cell`, `ins.table.header`, `ins.table.caption`, `ins.tableSort.hover`, `ins.tableSort.focus`, `ins.tableSort.sorted`, `ins.tableRow.selected`, `ins.callout.danger`, `ins.callout.warn`, `ins.tabs.tab`, `ins.tabs.tab.selected`, `ins.tabs.tab.hover`, `ins.tabs.tab.focus`, `ins.tabs.tab.disabled`, `ins.tabs.pill.tab`, `ins.tabs.pill.tab.selected`, `ins.tabs.pill.tab.selected.hover`, `ins.tabs.pill.tab.selected.disabled`, `ins.tabs.pill.tab.hover`, `ins.tabs.pill.tab.disabled`, `ins.disclosure.open`, `ins.disclosure.summary`, `ins.disclosure.summary.hover`, `ins.disclosure.summary.focus`, `ins.button.hover`, `ins.button.active`, `ins.button.focus`, `ins.button.disabled`, `ins.button.solid`, `ins.button.solid.hover`, `ins.button.solid.active`, `ins.button.solid.disabled`, `ins.button.plain`, `ins.button.plain.hover`, `ins.button.plain.active`, `ins.button.plain.disabled`, `ins.button.pressed`, `ins.button.pressed.hover`, `ins.button.pressed.active`, `ins.button.pressed.disabled`, `ins.field.invalid`, `ins.field.focus`, `ins.field.disabled`, `ins.field.placeholder`, `ins.listbox.option.hover`, `ins.listbox.option.selected`, `ins.listbox.option.selected.hover`, `ins.listbox.option.selected.focus`, `ins.listbox.option.selected.disabled`, `ins.listbox.option.focus`, `ins.listbox.option.disabled`, `ins.choice.disabled`, `ins.checkbox.focus`, `ins.switch.selected`, `ins.switch.focus`, `ins.switch.disabled`, `ins.segmented.focus`, `ins.segmented.option.hover`, `ins.segmented.option.active`, `ins.segmented.option.selected`, `ins.segmented.option.selected.hover`, `ins.segmented.option.selected.active`, `ins.segmented.option.selected.disabled`, `ins.segmented.option.disabled`, `ins.dialog.backdrop`, `ins.menu.item.hover`, `ins.menu.item.active`, `ins.menu.item.focus`, `ins.menu.item.disabled`, `ins.chips.chip`, `ins.chips.chip.remove`, `ins.chips.chip.remove.hover`, `ins.chips.chip.remove.active`, `ins.chips.chip.remove.focus`, `ins.choices.option.hover`, `ins.choices.option.selected`, `ins.choices.option.selected.hover`, `ins.choices.option.selected.disabled`, `ins.choices.option.disabled`, `ins.properties.legend`, `ins.properties.mark.selected`, `ins.properties.mark.focus`, `ins.status.ok`, `ins.status.warn`, `ins.status.danger`, `ins.status.off`, `ins.status.new`, `ins.log.time`, `ins.tree.row.hover`, `ins.tree.row.selected`, `ins.tree.row.selected.hover`, `ins.tree.row.focus`, `ins.pane.group.heading`, `ins.pane.group.note`, `ins.pane.overlay.backdrop`, `ins.dock.button.hover`, `ins.dock.button.open`, `ins.dock.button.open.hover`, `ins.splitter.hover`, `ins.splitter.active`, `ins.splitter.focus`, `ins.slider.hover`, `ins.slider.focus`, `ins.slider.disabled`, `ins.paginationItem.hover`, `ins.paginationItem.active`, `ins.paginationItem.focus`, `ins.paginationItem.current`, `ins.paginationItem.disabled`, `ins.toast.danger`, `ins.skeleton.circle`, `ins.drawer.start`, `ins.drawer.backdrop`, `ins.calendarDay.hover`, `ins.calendarDay.active`, `ins.calendarDay.focus`, `ins.calendarDay.today`, `ins.calendarDay.selected`, `ins.calendarDay.selected.hover`, `ins.calendarDay.disabled`, `ins.comboboxOption.hover`, `ins.comboboxOption.selected`, `ins.comboboxOption.selected.hover`, `ins.comboboxOption.disabled`.

## M. The option family

Measured: every token under the three groups, by its path below the group. Applied at: `ins.menu.item` menu.css:37 `insufferable-menu > button`; `ins.listbox.option` listbox.css:17 `select:is([multiple], [size]:not([size='1'])) option`; `ins.comboboxOption` combobox.css:27 `insufferable-combobox > ul[role=listbox] > li`. Tokens: ins.menu.item 15, ins.listbox.option 18, ins.comboboxOption 11.

| Token below the group | `ins.menu.item` (menu:37) | `ins.listbox.option` (listbox:5) | `ins.comboboxOption` (combobox:42) | Same in all that set it |
|---|---|---|---|---|
| `color` | `color.text.1` | `color.text.1` | `color.text.1` | yes |
| `backgroundColor` | `color.clear` | `color.clear` | `color.clear` | yes |
| `paddingBlock` | `space.2` | `space.0` | `space.2` | no |
| `paddingInline` | `space.3` | `space.2` | `space.3` | no |
| `gap` | `space.2` | not set | not set | yes (1 of 3 set it) |
| `borderRadius` | `radius.1` | `radius.1` | `radius.1` | yes |
| `outlineColor` | `color.clear` | `color.clear` | not set | yes (2 of 3 set it) |
| `outlineWidth` | `border.2` | `border.2` | not set | yes (2 of 3 set it) |
| `outlineOffset` | `border.inset` | `border.inset` | not set | yes (2 of 3 set it) |
| `font` | `typography.label` | not set | not set | yes (1 of 3 set it) |
| `active.backgroundColor` | `color.line` | not set | not set | yes (1 of 3 set it) |
| `disabled.color` | `color.text.3` | `color.text.3` | `color.text.3` | yes |
| `disabled.backgroundColor` | `color.clear` | `color.clear` | `color.clear` | yes |
| `focus.outlineColor` | `color.accent` | `color.accent` | not set | yes (2 of 3 set it) |
| `hover.backgroundColor` | `color.fill` | `color.fill` | `color.fill` | yes |
| `selected.color` | not set | `color.onAccent` | `color.onAccent` | yes (2 of 3 set it) |
| `selected.backgroundColor` | not set | `color.accent` | `color.accent` | yes (2 of 3 set it) |
| `selected.disabled.color` | not set | `color.text.3` | not set | yes (1 of 3 set it) |
| `selected.disabled.backgroundColor` | not set | `color.line` | not set | yes (1 of 3 set it) |
| `selected.focus.outlineColor` | not set | `color.onAccent` | not set | yes (1 of 3 set it) |
| `selected.hover.backgroundColor` | not set | `color.accentStrong` | `color.accentStrong` | yes (2 of 3 set it) |

## Not checked

- Consumers outside the repository other than `/Volumes/dev/Codeberg/BelType/studio-app` (searched for section F only).
- The FigCraft library file `figcraft/insufferable.figcraft` and what the sync does with a renamed or nested group; the `.component.kdl` files were searched as text only (sections B, C, F list the lines that name a group or a role).
- Whether Toghen still moves a group's tokens into a `variant` collection when a class becomes a part (`decisions.md:1048`): the rule was read in `/Volumes/dev/Codeberg/Toghen/lib/src/core/collection.ts`, no build was run with a changed token file.
- `pnpm build`, `pnpm test`: not run.
- Raw values in `src/base.css`, `src/index.css`, `src/tokens.css` (section H covers `src/components/*.css` only); `t()` calls there are in G.
- E3 decides a type by the property key, not by rendering: the three `link` keys with no rule are listed, not judged.
