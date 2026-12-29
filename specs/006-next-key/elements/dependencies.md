# What each stylesheet depends on

**The answer.** Few sheets stand alone. The ties are made by broad element selectors (`button`, `label`, `input`, `details`, `dialog`, `th`), by modules that write or query another element's markup, and by a few names that several files spell. The workable unit for one worker is a cluster, not a sheet.

Everything here is **read** in the sources at `cda1976` (`src`, `tokens`, `scripts`, `dev`, `test` are unchanged since), unless a line says otherwise. No browser was run.

## The table

Every sheet also has its own `tokens/<name>.tokens.json`, its document and its page in `dev/`. The table lists only what lies outside those. "Drawing" means a `.component.kdl` file.

| Sheet | Also depends on, or is depended on by | Same worker as |
| --- | --- | --- |
| avatar | nothing found | alone |
| breadcrumb | separator is the icon font's `chevron-right`, by code point | icon |
| button | scope stops at tabs, menu, `th[aria-sort]`, calendar `td`; it still reaches chips, pagination, dialog, calendar's arrows, dock. Busy ring: `tokens/spinner` and `ins-spin` in `progress.css`. Count in a button: `count.css`. Drawings of dialog, drawer, empty, toolbar use Button; pane, overlay, property row use IconButton | progress |
| calendar | `calendar.ts` writes `button.plain`, `insufferable-icon` (`chevron-left`, `-right`), `--select`, `--show`; `dates.ts`. Header arrows are drawn by `button.css`; `table.css` reaches its `th` and `td`, and `calendar.css` undoes it | button, table |
| callout | `[role=note]` and `[role=alert]` anywhere: properties' notices, and a toast with `role="alert"` | properties, toast |
| card | `.cards` wrapper. No tie found | alone |
| chips | remove button starts as a whole button; `--remove` in `commands.ts` | button |
| choice | every checkbox and radio: table rows, choices, segmented, properties' marks, a combobox or menu that holds one. Defines `checkbox` and `switch` tokens; the Checkbox drawing is also the radio in the choice row | choices, segmented |
| choices | stands on `choice.css` and `field.css`'s `label`; `data` is drawn by `count.css` | choice |
| combobox | input drawn by `field.css`; `combobox.ts` builds the list, `li.empty`, the status line; `comboboxAction` and `matches` in `keys.ts`. `listbox.css` does not reach it | field |
| count | names `button`, `summary`, `label`, `legend`, tree row. `tree.css` places the same `data`; `table.ts` sorts by `data[value]` | tree |
| dialog | **the drawer's header and footer are laid out and stuck here**. `table.ts` ignores controls inside a `dialog`. `test/build.test.ts` matches two of its rules as text | drawer |
| disclosure | every `details`; `summary` count is `count.css` | alone |
| divider | `menu.css` restyles `> hr` | menu |
| drawer | a `dialog`: see dialog | dialog |
| empty | `& :is(button, .button)` and `> insufferable-icon` | button (light) |
| field | every `label`, text input, `select`, `textarea`: properties, combobox, listbox, the chips' answer. The listbox drawing uses `ins.field` | listbox, properties |
| icon | the glyph rules are written by `build.mjs` from `src/icons.ts` or the app's list; `scripts/icons.mjs`; `ins.font.family.icon`; `icon.ts` writes `role` and `aria-hidden` | breadcrumb, table, tree |
| kbd | `menu.css` overrides margin and place | menu |
| link | every `a:any-link`, so breadcrumb and pagination override it | breadcrumb, pagination |
| listbox | only `select[multiple]` or sized; `field.css` draws the box | field |
| log | uses `small.status` | status |
| menu | excluded by `button.css`; `menu.ts` finds its opener by `commandfor`, listens for keys on the whole root; `table.ts` leaves `[popover]` contents out of a cell; `nextIndex` | toolbar |
| meter | nothing found | alone |
| pagination | its buttons also take `button.css`, its links `link.css` | button, link |
| popover | `div`, `section` only, so a shell `aside` escapes it | alone |
| progress | gives `button.css` its keyframes; its reduced-motion rule (`progress:indeterminate`) also reaches the spinner | button |
| properties | overrides `choice.css` (checkbox as a ring), `callout.css` (notice), `field.css` (width); `> button` is a `button.css` button | field, choice, callout |
| segmented | radios and labels start from `choice.css` and `field.css`; `tokens` parts use `:has()` | choice |
| shell | see coupling below. Also styles `insufferable-toolbar.dock`, `insufferable-splitter`, `small.status` in a dock; `:state(phone)` from `shell.ts`; `--ins-size-shell-*` read by `shell.ts` | toolbar, button, status |
| skeleton | nothing found | alone |
| slider | `field.css` excludes `range` by name | alone |
| status | drawn in dock buttons (`shell.css`) and log lines; drawings DockButton and LogLine use Status | shell, log |
| table | `table.ts`: `thead`/`tbody` checkboxes, `th[aria-sort] > button`, `data`/`time`, `[hidden], [popover], dialog`; `gridMove`. `button.css` excludes its sort buttons. Sort marks are icon glyphs by code point. `th`, `td` reach calendar | calendar, choice |
| tabs | excluded by `button.css`; `tabs.ts` writes `role`, `hidden`, `tabindex` on panels anywhere in the root; `--select` shared with calendar; `nextIndex`. `scripts/init.mjs` writes a page with tabs | button (the scope line) |
| tag | tree rows restyle it, and `tree.ts` leaves `small.tag` out of type-ahead; TreeRow drawing uses Tag | tree |
| toast | `callout.css` under `role="alert"`, for the apps that still write one | callout |
| toolbar | `toolbar.ts` sets `commandfor`, `aria-expanded`, and `hidden` or `popover` state on any element named by `aria-controls`; `nextIndex` | shell, menu |
| tooltip | `:where([interestfor])` on any control; `tooltip.ts` writes `aria-describedby` there | alone |
| tree | `data`, `code`, `small.tag`; chevron is an icon glyph; `treeAction`, `typeAhead` | count, tag |

## Files every worker would touch

Give each one owner: `src/keys.ts` with `test/keys.test.ts` (`nextIndex` serves tabs, menu and toolbar), `src/commands.ts`, `src/icons.ts`, `src/index.css` (order settles ties of equal weight), `src/base.css`, `tokens/vocabulary.tokens.json`, `dev/index.html`, `dev/demo.html`, `dev/page.css`.

The state selectors are spelled in the tokens, not in the sheets. `vocabulary.tokens.json` says what `selected`, `disabled`, `invalid`, `solid` and `plain` mean for everyone. A group's own `parts` can respell one (`choices`, `segmented`, `listbox`, `table`, `tree`, `calendar`). Changing a mark's selector may mean editing only JSON.

## The five most likely to surprise

1. **The drawer borrows the dialog's header and footer.** `drawer.css` sets their margins and offsets. `position: sticky`, the flex row and the ground come from `dialog.css`. A repair of the dialog header at 400% zoom moves the drawer too.
2. **The shell is four elements.** `shell.ts` writes `popover` and `aria-expanded` when narrow. `toolbar.ts` turns `aria-expanded` into `hidden`, `showPopover` or `hidePopover`, and listens for `toggle`. `splitter.ts` hides itself by watching the pane's `hidden` and `popover`. `shell.css` places the overlay by adding up the dock's token widths. The toolbar, splitter and shell repairs are one job.
3. **A busy button is drawn partly by the progress sheet.** The ring's animation `ins-spin` is defined in `progress.css`, and its size in `tokens/spinner.tokens.json`. Neither names the button.
4. **The icon font is a dependency of sheets that never say "icon".** `table.css`, `tree.css` and `breadcrumb.css` write glyphs by code point. An app that lists its own icons gets only those in its font (`build.mjs`). **Observed** by text search in `examples/app`, a local build: its list lacks `selector`, `arrow-up`, `arrow-down`, `chevron-right` and `chevron-left`, while its sheet still writes the first four glyphs. **Reasoned:** the sort, tree and breadcrumb marks and the calendar arrows draw nothing or a fallback there. Settle it by opening that page with a table, a tree and a calendar.
5. **`button.css` reaches more than its exclusion list suggests.** Chips' remove, pagination, calendar arrows, properties' buttons and dock buttons all start from it. Only their more specific selectors keep them apart. Changing a base button property changes all of them. Changing the `to (...)` list changes tabs, menu, table and calendar.

## What I could not settle

Whether any rule leaks through the overlaps listed (callout under toast, button under chips) is not observed: a computed-style probe would say. Ties made by an app's own markup, such as a menu inside a tab panel inside a shell, were not looked for beyond what modules query.
