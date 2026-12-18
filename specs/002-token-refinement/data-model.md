# Data model: The tokens, refined

The rename table, whole, for the author's gate before a token is renamed. A path is written without its leading
`ins.`; a custom property without its leading `--ins-`. "Unchanged" means the built stylesheet keeps every
spelling, which was tried.

## 1. Groups that move, custom properties unchanged

Every token under the old group moves under the new one with its states. The component files that name the old
path are edited in the same lane.

| Today | After | What it is |
|---|---|---|
| `tableSort` | `table.sort` | the button in a sortable header |
| `tableRow` | `table.row` | a row that can be selected |
| `dialogHeader`, `dialogFooter` | `dialog.header`, `dialog.footer` | the dialog's two bars |
| `dialogSmall`, `dialogLarge` | `dialog.small`, `dialog.large` | class variants, plain subgroups |
| `dialogAlert`, `dialogFloating` | `dialog.alert`, `dialog.floating` | an attribute and a pseudo-class, plain subgroups |
| `sliderTrack`, `sliderThumb` | `slider.track`, `slider.thumb` | the platform's two parts |
| `breadcrumbSeparator` | `breadcrumb.separator` | the mark between two links |
| `paginationItem` | `pagination.item` | a page's link or button |
| `tooltipTrigger` | `tooltip.trigger` | the element a tooltip is for |
| `emptyHeading` | `empty.heading` | the empty state's heading |
| `calendarTitle`, `calendarWeekday`, `calendarDay` | `calendar.title`, `calendar.weekday`, `calendar.day` | the month, a weekday's head, a day's button |
| `comboboxOption`, `comboboxEmpty` | `combobox.option`, `combobox.empty` | an option, and the line shown when none matches |
| `progressValue`, `progressBusy` | `progress.value`, `progress.busy` | *beyond ruling 3, for the gate* |
| `meterOptimum`, `meterSuboptimum`, `meterWorst` | `meter.optimum`, `meter.suboptimum`, `meter.worst` | *beyond ruling 3, for the gate* |

## 2. Groups that move, custom properties respelled

| Today | After | Custom properties | Why |
|---|---|---|---|
| `breadcrumbCurrent` | `breadcrumb.page` | `breadcrumb-current-color`, `-font-weight` → `breadcrumb-page-…` | "current" is a word of the vocabulary |
| `iconButton` | `button.icon` | `icon-button-…` (2) → `button-icon-…` | it is a button, not a part of the icon |
| `toasts` | `toast.region` | `toasts-…` (4) → `toast-region-…` | the region the toasts stack in; the manual's own word |
| `avatars` | `avatar.stacked` | `avatars-…` (2) → `avatar-stacked-…` | an avatar inside a stack, not the stack |

## 3. Keys that turn logical

| Token | Key today | After |
|---|---|---|
| `table.cell` (2), `table.header` (1), `tabs` (2), `tabs.tab` (2), `tabs.tab.selected` (1) | `borderBottomColor`, `borderBottomWidth` | `borderBlockEndColor`, `borderBlockEndWidth` |
| `spinner` (1) | `borderTopColor` | `borderBlockStartColor` |

Nine custom properties: `…-border-bottom-…` → `…-border-block-end-…`, `spinner-border-top-color` →
`spinner-border-block-start-color`.

## 4. Roles renamed or merged

| Today | After | Value | Readers |
|---|---|---|---|
| `size.hint` | `size.measure.1` | 199 px | the tooltip |
| `size.toast`, `size.list`, `size.dialogSmall`, `size.side` | `size.measure.2` | 322 px | toast region, combobox list, small dialog, drawer, side pane |
| `size.measure`, `size.sideMax` | `size.measure.3` | 521 px | dialog, popover, the side pane's bound |
| `size.dialogLarge` | `size.measure.4` | 610 px | large dialog |
| `motion.hintHide` | `motion.fast` | 144 ms | the tooltip's hiding delay |
| `motion.toast` | `motion.medium` | 233 ms | the toast |
| `motion.hintShow`, `motion.drawer` | `motion.slow` | 377 ms | the tooltip's showing delay, the drawer and its backdrop |
| `typography.tag` | `typography.caps` | unchanged | the tag, a pane group's heading |
| `typography.dock` | `typography.caption` | unchanged | a dock button |
| `color.text.3` | `color.text.disabled` | unchanged | eighteen disabled states |
| `border.inset`, `border.outset` | `ring.inset`, `ring.outset` | −2 px, 2 px | seventeen rings |

Custom properties respelled: `size-hint`, `size-toast`, `size-list`, `size-dialog-small`, `size-dialog-large`,
`size-side`, `size-side-max`, `size-measure` → `size-measure-1` to `-4`; `motion-hint-hide`, `motion-hint-show`,
`motion-drawer`, `motion-toast` → `motion-fast`, `-slow`, `-slow`, `-medium`; `typography-tag…`,
`typography-dock…` (the style and its letter spacing) → `typography-caps…`, `typography-caption…`; `color-text-3`
→ `color-text-disabled`; `border-inset`, `border-outset` → `ring-inset`, `ring-outset`.

**Kept, with the reason in their description:** `size.dock`, `size.sideMin`, `size.shellNarrow`, `size.shellPhone`
(the shell's own, the last two read by name from its script); `motion.spin`, `motion.sweep` (each names a motion);
`size.control`, `size.box`, `size.dot` (already generic).

## 5. Roles added

| Role | Light | Dark | Meaning | Owes |
|---|---|---|---|---|
| `color.fillDeep` | the step `line` reads today | the same | a neutral control's ground while pressed | text 1 at 4.5:1 (13.17, 8.85) |
| `color.sunk` | one step below `fill`, the grey's 50 | the desk's own ground: the ramp has nothing between the surface and `fill` | a ground below the surface it sits in: a track, a well | text 1 at 4.5:1 (14.88, 16.54). Text 2 reaches 4.36 in light, so it is not used there, as on the desk |
| `color.okTint` | the green's lightest step | its 900, as the other tints | a ground tinted with the ok, beside the danger and warn tints | text 1 (16.55, 13.69) and the link (5.04, 5.35) at 4.5:1 |
| `color.pasteboard` | one step below `desk`, the grey's 100 | the desk's own ground | the desk around paper in a layout tool | text 1 at 4.5:1 (13.17, 16.54). White paper reaches 1.32 on it, and no ground of the ramp gives paper 3:1: the paper is told by its edge or its shadow, which is the app's |
| `radius.0` | 0 | 0 | a square corner | |
| `size.icon` | the icon's 21 px | | the box an icon sits in | |
| `motion.ease` | `cubic-bezier(0.25, 0.1, 0.25, 1)` | | the curve the elements share: the browser's own `ease`, now a token | |
| `ring.color`, `ring.width` | the accent, the wide border | | the focus ring | the accent's own pairs |
| `typography.code` | the monospace face at the small size, regular, the normal line | | text in the monospace face: a path, a value, a time | |

The steps of the four colours are proposed here and fixed by the lane under the contrast gate; each measured ratio
is written in the ruling's record.

## 6. Values that change

| Token | Today | After | Why |
|---|---|---|---|
| `field.placeholder.color` | `text.3` | `text.2` | a placeholder is read, and is not disabled |
| `drawer.start.borderInlineStartWidth` | the literal 0 | `border.0`, a new step of 0 | the one literal |
| `status.warn.borderRadius`, `status.danger.borderRadius` | `space.0` | `radius.0` | a radius reads a radius |
| `chips.chip.remove` inline and block size | the icon's font size | `size.icon` | a box reads a size |
| six pressed grounds, the chip's remove under the pointer, the pressed button when disabled | `line` | `fillDeep` | a ground reads a ground; the value is the same |
| the pane's head | its own height | `size.control` | ruling 12 |

## 7. What an app's density partial sets

Two tokens: `size.control` and the text size the controls read. The lanes list every height and every font that
does not follow them; the page `dev/density.html` draws the index under 29 px and 13 px.

## 8. The rules, as the test holds them

See [contracts/rules.md](./contracts/rules.md).
