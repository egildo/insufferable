# Changelog

## Unreleased

### On upgrading

An app built on 0.5.5 looks at these. The entries after them say more.

**The build may stop**

- A colour of yours breaks a contrast pair, or is see-through: give that role a solid colour that holds.
- You set `ink` or `onInk`: `onInk` must now hold 4.5 to 1 on `inkDeep` too. Whoever calls `failures` in `color.js` gives it that role.
- A token file of yours names `ins.divider.adjoined`: take it out.
- An icon you drew is not on `viewBox="0 0 24 24"`, with or without `out`: redraw it on that grid.

**It looks different**

- Any link with `aria-current`, in a nav or a list of steps as in a menu of links, takes the text colour, a heavier word and a thicker line.
- Whatever carries `hidden` is now hidden, also where it used to show.
- `th[scope=row]` looks like a cell, not a header; `th[scope=row] { color: var(--ins-color-text-2); font: var(--ins-typography-label) }` brings back all but its darker bottom line.
- `pre` folds long lines; where columns matter, write `@media screen { pre { white-space: pre; overflow-x: auto } }`.
- A short `hr` starts at the start: centre it with `margin-inline: auto`.
- A bare `hr` in a row no longer pushes what follows to the far end: give what follows `margin-inline-start: auto`.
- Of two `hr` in a row, only the first is drawn.
- In a calendar only today and the chosen day have a border.
- A closed `details` prints open, and a toast does not print.
- A refused radio group now has the kit's ring: take off any mark of your own.
- A menu or a popover is no taller than the room above or below its button: a popover you gave a `height` needs a `max-block-size` too.
- With `out` set, your own drawing of an icon is used, where 0.5.5 took Tabler's icon of the same name.
- A very pale brand gets a slightly darker accent tint in the dark scheme.
- A `<fieldset>` without a class loses the browser's grooved frame: a hairline if it holds fields, nothing if it holds only radio buttons or checkboxes. Its legend is in the label style. One with a class of yours is as it was.
- A pane's head stays in view while the pane scrolls. If you gave a pane a `padding` of your own, set `--ins-pane-padding` in its place. The head lies at a `z-index` of 2, as a dialog's title and actions now do, or of 1 in a pane or a dialog inside another, and a toast at 3: something of your own that must lie over them needs more.
- A side pane that holds property rows is at least 307 px wide, 302 with 29 px controls, where the splitter could draw it in to 233.
- A solid button held down is lighter than under the pointer in the light scheme, and darker in the dark: it used to go back to its colour at rest. **If you set the ink, by a token or by `--ins-color-ink`, set `inkDeep`, `--ins-color-ink-deep`, as well,** or your button turns the house grey while it is held. Your `--ins-button-solid-active-*` is read as before.
- In Chromium and WebKit a `<select>` has the kit's chevron. If you draw `select::picker-icon` with a sign of your own, add `border: 0; rotate: none; inline-size: auto; block-size: auto; margin: 0`, or the chevron is drawn with it.

**It behaves differently**

- A menu is already closed when its item acts: if you empty the menu as it closes, do it on `toggle`, not `beforetoggle`, or the item's command is lost.
- In tabs, a menu or a toolbar, a press on an `aria-disabled` button is now cancelled (no dialog, no submit): a click listener asks `event.defaultPrevented`; custom `--` commands still arrive, so refuse them there.
- In a combobox a second Escape no longer empties the field, except in a `type="search"` field in Chromium and Firefox.
- A tree sends its command on Space as on Enter: if your app used Space on a row for something else, check it.
- A table's Select all takes only the checkbox in each row's first cell, and the header box must be in the header's first cell.
- Select all skips rows with `hidden`; a row hidden by a class is still taken, so filter with `hidden`.
- A text field inside a menu can no longer be clicked into: put it in a popover.
- Generated `id`s have changed: find a generated part inside its element, or write your own `id` on it.
- A menu's button now carries `aria-haspopup="menu"`: look at a style, a script or a test of yours that reads the attribute.

**Your own styles**

- A `button` rule of yours in `@layer ins.components` now wins over the kit's.
- A layer ordered before the kit's, or `ins.components`, now loses to `hidden`, and its outlines go in forced colours; a layer after the kit's is as before.
- A `display` of yours that wins over the kit, in a later layer or in none, also shows what is `hidden`: add `:not([hidden])`.
- A dock with its padding taken away now clips its focus ring: keep the padding, or write `overflow: visible`.
- Fields in a row with `flex-wrap: nowrap` now shrink, to as little as a few letters: let the row wrap.
- `--ins-pagination-item-hover-background-color` no longer reaches the current page: set `--ins-pagination-item-current-hover-background-color` too.
- On paper and in forced colours `--ins-status-border-width` reaches only the `off` mark.

**Your markup**

- In a tab, a legend or a pane's heading, put a name that runs the other way and ends in a full stop inside `<bdi>`.
- A `<data>` in a heading that is a child of a `<header>` is now drawn as a count.
- In a log, keep each line's words in one element.
- On your `ul.avatars` write `role="list"`.
- In property rows, a value that is only read is a `<dl class="property">`, and a conflict is two radio buttons in a `role="note"`. Your `output`, and your alert with two buttons, are drawn as before: change them when it suits you.

**Code and files**

- `ComboboxState.hasText` and `ComboboxAction.clear` are gone.
- `comboboxAction` answers Enter with no option reached by `{ open: false, active: -1 }`: close the list and do not cancel the key.
- `treeAction` now answers Space.
- If you copy the scripts by hand, copy `elements.js` too: the element scripts import it.

### What changed

- **A table can be worked from the keyboard.** `<insufferable-table grid>` is a grid in the Authoring Practices' sense, without editing: one Tab stop, the arrows, Home, End, Page Up and Page Down from cell to cell, the header among them, and a focus that moves to the next row when its own goes. Whoever is in the table when the script arrives keeps their place. A table without the attribute is as it was. New: `gridMove` in `keys.js`, and the properties `--ins-table-gridcell-*` for a focused cell's ring.
- **A dialog's footer covers what scrolls beneath it, in a form too.** A footer in a form had no ground, and the fields showed through; the form now hands the dialog's ground on. The header and the footer of a dialog and of a drawer reach its sides, so a field's focus ring does not show beside them.
- **A key that is somebody else's.** `notOurs` in `keys.js` says whether a key was already used, is part of a composition, or is held with Alt, Control or Command. Ask it first in an element of your own and leave such a key alone, as the manual's list box does. The tabs, the toolbar, the menu, the tree, the splitter and the combobox ask it too, so Alt with Left is the browser's Back again. The combobox still takes Alt with Up and Down, its pattern's own keys, to open and close the list.
- **The manual and the guide are in the package,** since the kit's own documents link to them. The manual's own listbox now moves its Tab stop to what is chosen: if you copied it, add `subtree: true` to its observer. The guide's dark panel paints its own ground, or its words could not be read. The manual gains the small jobs that are not elements: a button that copies, clears, steps, shows a password or ticks all; what day tomorrow is; the link past the menu.
- **A value the build cannot read is named with its file.** The message named the token alone, and for a reference to nothing it pointed into the kit.
- **The build measures the colours an app ends with.** A colour in an app's own file, a role in `light` or `dark` or a step of the palette in `tokens`, or on its own resolver, that breaks a pair stops the build, and the message names the scheme, both roles, the file, the ratio and what is owed. A see-through colour in one of those roles stops it too. An app that built before may stop here: give the role a colour that holds. Five more pairs are measured, and `accent` on `raised` owes 4.5 now, not 3. In `color.js`, `failures` takes an optional second argument, a function from a role to the words printed after its colour, such as its file. A brand pinned very pale has its `accentTint` one step darker in dark, and the build says so.
- **A slider shows its value in forced colours.** The track is there an empty tube and the thumb a disc, drawn by outlines that are clear otherwise, so nothing changes in ordinary colours. `ins.slider.track` and `ins.slider.thumb` each gain `outlineColor`, which a theme leaves clear, `outlineWidth` and `outlineOffset`.
- **Select all takes rows, not every box.** In `<insufferable-table>` a row's box is the checkbox in its first cell, when it is enabled and the row is not `hidden`; the header's box is the one in the header's first cell. Any other checkbox is the app's. So filter with `hidden`: a row hidden by a class is still taken. A page whose choosing box stands elsewhere moves it to the first cell. The header's box also counts again after a Reset and after Back.
- **A heading sorts inside a form.** The table writes `type="button"` on a sort button that has no type, and a table inside a cell keeps its own headings.
- **A row's own name looks like the cells beside it.** `th scope="row"` no longer takes a column's look, so a theme's `ins.table.header` does not reach it. A page that wants it quiet writes `th[scope=row] { color: var(--ins-color-text-2); font: var(--ins-typography-label) }`. A `th` without a `scope` is as it was. The sort mark is no longer read out.
- **A busy button keeps its name.** Its words are clear while it works and no longer hidden, so a word in a `span` is still read. In forced colours its ring is seen to turn, words written bare can still show under it, and a toggle that is on has a second edge. An icon button keeps its width in a crowded row. A button with `aria-disabled` is grey in forced colours, as one with `disabled` is. In a dock and in a pagination a busy button's words are clear too, where they were drawn through the ring.
- **Buttons are drawn in a shadow root in Firefox.** The button's rules are no longer in a `@scope`. A rule of your own for `button` in the layer `ins.components`, of the same weight and after ours, used to lose and now wins. The guide's sample for a shadow root works in Safari too: it fetches the stylesheet, since Safari cannot import one as a module.
- **The current link is drawn.** A link with `aria-current` takes the text colour, a heavier word and a thicker line, so a menu that already carries the attribute looks different after the update. New: `--ins-link-here-color`, `--ins-link-here-font-weight` and `--ins-link-here-text-decoration-thickness`.
- **A field stays in its box.** A select with a long option no longer widens a phone's page in Firefox and Safari, and a file input keeps to its box too. A closed select cuts a word too long for it, where Chromium and Safari let it widen the page. A list, with `size` or `multiple`, is held in Firefox alone, which keeps a chosen option on one line and cuts it, with no way to scroll to its end, as it did in 0.5.5. Safari's list still grows with the longest option. For long options, use radio buttons. In a row that cannot wrap, fields now shrink instead of running past its edge: let such a row wrap.
- **A refused question shows on its answers.** `aria-invalid="true"` on a `fieldset role="radiogroup"` rings its radio buttons, as the browser's own refusal does. A page that drew its own mark there now has both.
- **A choice is seen in forced colours.** A switch is there the platform's checkbox, ticked when it is on, and each segment of a segmented control shows its radio button.
- **A segmented control loses no choice in a narrow pane.** A segment that does not fit takes the next row, except in a table cell.
- **Choice rows keep to their pane.** A name with no place to break is broken, and a disabled row greys its description too. Rows of checkboxes, already drawn, are documented.
- **A tree keeps its keys and its names.** Space chooses as Enter does, so `treeAction` in `keys.js` answers it, a held key chooses once, and no key of the tree scrolls the page. A control in a row, a link or a `label` among them, keeps its clicks, and the row is not chosen by them. A row with `hidden` is passed over. Rows added later get an `id` of their own. The chevron is no longer read out with a row's name, and right to left an open row's points down, where it pointed up.
- **The tooltip's fallback is a hint.** Where the platform has no `interestfor`, Escape closes the hint and not the dialog under it, the pointer may rest on it, and a tap does not show it. In every browser a hint that lies over another control goes as the pointer comes to that control, so the next button of a column can be pressed; and it goes with a control that is removed. Of several controls that name one hint, it stands by the one reached. A press on its control closes it there. In forced colours it has an edge. In every browser, a bare `popover` or `popover="auto"` on a tooltip becomes `hint`, so it no longer closes an open menu as it shows.
- **A divider is drawn in a grid and in a column.** It had no length there, and two in a row left the room of two. The browser's auto margins are cleared, so a short `hr` starts at the start, and a bare one in a row no longer pushes what follows to the far end: write `margin-inline: auto` on the one, `margin-inline-start: auto` on what follows the other. Removed: `--ins-divider-adjoined-border-block-start-width` and `--ins-divider-adjoined-margin-block-start`. A token file of yours that sets `ins.divider.adjoined` stops the build: take it out.
- **A meter wears our colours in Firefox,** where the browser's own lay over them. In forced colours an empty meter is seen.
- **The starter page has a main region and no dead button.** `insufferable init` writes a button that opens a dialog, a type on every button, and tabs with words in their panels.
- **The pane you are typing in stays.** When the window narrows, a shell closes its side panes, but for the one that holds the focus: it opens over the main pane with the caret where it was, and one Escape closes it. A splitter that had the focus hands it to the dock's button.
- **The shell's panes keep their word.** A pane the page closed stays closed whatever the order of the scripts. On a phone the sheet of the far side is as wide as the screen. Where the shell has a height, a dock taller than it scrolls. A dock's button that is `disabled` or `aria-disabled` looks it: `--ins-dock-button-disabled-color` and `-background-color`, and the same under `--ins-dock-button-open-disabled-`. A dock now clips what reaches past its padding, so an app that takes the padding away gives it back, or writes `overflow: visible`, or the focus ring of its buttons is cut.
- **A splitter settles only what moved.** One whose pane has no smallest and largest width, as outside the shell, leaves the pane as it is, where it made it as narrow as its padding, and answers no key and no drag until there are two; then it starts from the pane's own width. It sends `change` only when its value has changed. Its `value` sizes the pane at once, so whoever hears `input` reads the new width. It leaves chords to the browser, and its grip is seen in forced colours.
- **A toolbar keeps its place.** A button that becomes `aria-disabled` under the focus keeps the Tab stop, so write that and not `disabled` on a button that spends itself. A hidden button is passed over, a toggle in a form works, and chords are left to the browser.
- **A property row says where its value comes from,** in a `p` after the reset, which stands on a line of its own under the value. A row with no mark lines up with the others, a value with no unit after it takes the unit's room, an `output`, a `textarea`, a meter, a progress bar and a combobox too, and in forced colours the mark is the platform's checkbox.
- **A conflict in a property row is a choice, and does not interrupt.** It was an alert with two buttons, and the one pressed took the other value away for good. It is now a note with two radio buttons, yours and theirs, each with its whole value: an answer fills the field, “yours” follows what is typed there, both stay until the app saves, and the app says the news once in a status line. `--accept` and `--dismiss` stay in the vocabulary, for a notice whose answers are things to do.
- **A value that is only read, in the property rows, is text:** `<dl class="property">` holds a name in a `<dt>` and its value in a `<dd>`, and as many pairs as follow one another. It was an `output`, which a browser hands to a screen reader as news.
- **An app's icons are added to the five our elements draw,** `arrow-down`, `arrow-up`, `chevron-left`, `chevron-right` and `selector`. Its own drawings are found when `out` is set, and must be on the 24px grid, `viewBox="0 0 24 24"`, or the build stops. An icon's character has no spoken text, so a button's name is its words.
- **A combobox's keys do what the list shows.** Enter with no option reached closes the list and is still the form's. When the app has taken away the reached option, the first Enter closes the list and sends nothing. Escape closes the list and nothing more: a second press no longer empties the field, but for a `type="search"` field in Chromium and Firefox, which empty it themselves. Alt with Up on a shut list opens it and reaches nothing, as Alt with Down does. Chords, Shift with an arrow and the keys of an input method are left alone, and a `readonly` field is offered nothing. A list the app empties while it is open, with no key pressed meanwhile, waits unseen and comes back when it is filled. With `filter="none"` and no `empty` words, a list emptied as the person types may be shut, and the answer does not open it again: an app that works so sets `empty`. In forced colours the active option has a box: `ins.combobox.option` gains `borderColor`, which a theme leaves clear, and `borderWidth`. The list is never taller than the room on its side of the field, so an option a key has reached is in the window, and stays there in Safari when a font lands while the list is open. A combobox far down a pane no longer lengthens the page. A `disabled` option is shown in every browser, Firefox too, and `{n}` in `results` counts only what can be chosen. In `keys.js`, `ComboboxState.hasText` and `ComboboxAction.clear` are gone, and `comboboxAction` answers Enter with no option reached by `{ open: false, active: -1 }`: close the list and do not cancel the key.
- **A bar that waits no longer looks finished in Firefox,** and it stands still for whoever asks for less motion. In forced colours the bar is drawn and the ring is seen to turn. A ring keeps its shape in a tight row. The document now hides the ring with `aria-hidden="true"` and lets the words beside it say what is waited for.
- **A count stays after its name, whichever way the name runs.** In a tab, a legend and a pane's heading it was drawn before a name in the other direction. A foreign name that ends in a full stop now needs a `<bdi>` there. A `data` in a heading that is a child of a `<header>` is a count too: regular weight, tabular figures.
- **`hidden` hides every element.** Most of the kit's elements have a `display` of their own, and stayed on the page. The stylesheet has a fourth layer for it, `ins.last`. A layer of an app's own that is ordered after the kit's wins over it, as before; one ordered before, or `ins.components`, now loses to it. An app that writes a `display` in such a later layer, or outside any, still writes `:not([hidden])` beside it. `hidden="until-found"` stays the browser's.
- **In forced colours only the control with the focus has a ring.** Every control had one, so the focus could not be seen. A refused field has a dashed ring until it has the focus. An app's own outline is kept when it is written outside any layer, or in one ordered after the kit's.
- **A menu closes before its item acts,** so the focus is back on its button, inside another popover too, and a dialog the item opens returns there as long as that button still shows. An item's own listener now finds the menu closed, and an app that empties the menu as it closes does it in `toggle`, not in `beforetoggle`, or the item is gone before it acts. The menu takes the name of the button that opened it, and keeps its keys after a press on a disabled item. In a vertical toolbar, and in a grid when it is alone in its cell, Down on its button moves on and opens nothing. A text field inside a menu can no longer be clicked into: put it in a popover.
- **A menu's button says that it opens a menu,** by `aria-haspopup="menu"`, which the element writes on each button that opens it by `toggle-popover` or `show-popover`. And an item that names the menu in `commandfor`, for an app that hears its commands there, no longer gives the menu its name.
- **The menu and the popover stay inside the window.** One that is wider than the window wraps. One that is taller than the room above its button and below it scrolls on the roomier side, where it covered the button, and in a scrolled page ran past the window's edge in Chromium and Safari: a popover you gave a height of its own needs a `max-block-size` too. In a window as low as a page enlarged four times, where neither side may leave it room, it lies over its button in the middle of the window. A popover is as wide as what it holds, up to its greatest width, which it takes whole for an empty state, and no longer squeezed into the room beside its button.
- **In a low window a dialog's and a drawer's title and actions scroll with the rest,** where they left no room for what they frame, and a long word in the title breaks. On a phone the title scrolls and the actions stay. What the keyboard reaches is clear of a title of two lines, and of two rows of actions; a longer title still covers it. Where the close button would leave the title less than a word, as on a phone with its text twice as large, the button goes under it; a header that holds more than the two is laid out as before. The document's example keeps its fields inside the form, so Enter saves. A drawer is for looking or changing something and then leaving; what is used together with the page is an `aside` or a pane.
- **A status's word is written once.** Beside a word, leave the mark empty; a word inside the mark is still read. On paper and in forced colours the border fills the mark, so there `--ins-status-border-width` reaches `off` alone.
- **A toast in a drawer stands in the window's corner,** where it was cut at the drawer's edge and scrolled away with what the drawer holds.
- **What is chosen can be read on paper.** A browser prints no grounds unless it is asked to. A solid button, a pressed toggle, a chosen segment, day or row and the current page then came out pale, as if unavailable, a switch looked the same on and off, and a meter, a progress bar and a slider were blank. They keep their grounds.
- **A toast does not print.** An app that wants it on paper writes `@media print { .toasts { display: grid } }`.
- **A log's words have a column of their own,** with a mark before them or without, and a long path breaks. In a log with no mark at all the words start a little further in. Write the words in one element. The document has the script that follows the end.
- **An empty state's heading may be of any level.** An `h5` and an `h6` are drawn as the others are.
- **The current page number can be read under the pointer.** It keeps the accent, also while it is pressed (`--ins-pagination-item-current-active-background-color`), as a finger does with no pointer over it, keeps a grey ground when the row is unavailable, by `--ins-pagination-item-current-disabled-color` and `--ins-pagination-item-current-disabled-background-color`, and is underlined in forced colours. An app that set `--ins-pagination-item-hover-background-color` sets `--ins-pagination-item-current-hover-background-color` for it too. A page link that leads nowhere has no `href`: `<a role="link" aria-disabled="true">`. A button with an icon is as wide as a link with one.
- **A link to something near the top of a closed disclosure keeps its title in view, and a closed disclosure prints open.** To print one as it stands: `@media print { .answers:not([open])::details-content { display: none } }`.
- **A calendar's month button keeps the focus,** so a second press turns another month and never chooses a day. Tab comes back to the day that had the focus. The chosen day keeps the accent while it is pressed. In a narrow window with large text a day is no wider than its cell, where the next day's button took its press. Only today and the chosen day have a border, which tells them apart in forced colours: `ins.calendar.day.selected` gains `borderWidth`, and an app that coloured every day's border now sees it on those two.
- **Tabs work in a form, and leave other keys alone.** The element writes `type="button"` on a tab that has no type: inside a form such a tab did nothing, and kept Enter from saving in Firefox. A chord, or a key already cancelled, no longer changes the tab. A tab with `hidden` is passed over. A tab added in front no longer takes the `id` of another. Two tabs may name one panel. A strip that marks no tab opens on the panel somebody is already writing in when its script comes late. In forced colours the selected tab is told from the others.
- **A long line of code folds,** on the screen and on paper, so one command no longer makes a narrow page scroll sideways. A page whose columns matter writes `@media screen { pre { white-space: pre; overflow-x: auto } }`. On paper a `mark` keeps its ground. A link in a `mark` takes the mark's colour: in dark it was pale on yellow.
- **A chip's button stays in reach of a long value.** The value breaks inside its chip when all of it stands in one `<code>` or `<span>`, in the page, a pane, a card, an empty state or a dialog. Write `type="button"` on a chip's button, or inside a form it does nothing. In a row or a grid of your own, a `fieldset` or a table cell the list may still grow to its longest word: `chips.md` says what to write there. The document has the script that removes a chip and hands the focus on. A button that is `disabled` or `aria-disabled` looks it: `--ins-chips-chip-remove-disabled-color` and `-background-color`.
- **A toast has nothing to press and carries no failure.** That is how the kit now documents it, one message at a time: an Undo or a refusal stands beside its subject, in a callout. Nothing is taken away yet: `warn`, `danger` and the room for a button are still drawn.
- **What is unavailable can be found.** In tabs, a menu and a toolbar the arrows pass over a button with `disabled` or `hidden` and stop at one with `aria-disabled="true"`, which can be read and refuses. The press is still heard, so the app can say why. On upgrading, look at what answers such a press. A command that starts with `--` still goes out, and its click is not cancelled: the app reads `event.source` and refuses it, and a listener for clicks asks for the attribute. Any other press on such a button is cancelled: one that opens a dialog, a menu or a popover, one that sends a form, one with only a click listener. The app hears the click and asks `event.defaultPrevented`; a listener on the document in the capture phase runs too early for that, and asks for the attribute. A menu's opening button with the attribute opens nothing, wherever it stands; outside the three its click is not cancelled, so a listener for it asks for the attribute. In a table a column's button with the attribute no longer sorts. The reason in a menu item's `<small>` takes the second grey, `--ins-menu-item-reason-color`.
- **A generated name passes over one the page already has.** An element with no `id`, and its tabs, rows, opening button, list and options, take the next free number. So tabs, a toolbar, a menu, a tree, a table or a calendar that an app saved awake, and writes into the markup of a new page, works beside a new one there. Put back by script beside one that is already awake, or woken outside the page, it may still share a name, and then one of the two answers no press, or a row of a tree is read out with the other's words: give such an element an `id` of your own in its markup, since one written after it has woken can leave its buttons pointing at the old name. Write one on an element, a tab, a row or an opening button that you look up, too, since the made-up ones change: a tab's no longer tells its place. A calendar's heading is no longer the calendar's `id` and `-title`, and an option's is new each time the list is drawn: find those inside their element. The scripts that make names import `elements.js`, which the build writes beside `keys.js`. New there: `freeId(element, stem)`, which gives a free `id` for an element of your own.
- **What is the same is not written again.** An icon that is given its name again, and a calendar that is given a date it already shows, draw nothing. An app that watched what they draw, and wrote the same value back, used to wake itself for ever. A calendar whose days an app has altered still draws them again.
- **Whatever takes the focus wears the kit's ring,** a heading or a region sent the focus by a script among them, where the browser's own showed. A rule of an app's own for `:focus-visible` wins as before. Paper leaves the ring out.
- **The ring of a chosen thing can be seen.** On a calendar's chosen day it is light and lies inside the fill, where it was the fill's own colour. In a tree the chosen row's bar gives way to it.
- **A tab wider than its strip shows its start,** where its name begins, when the focus reaches it.
- **A combobox follows the app's words while its list is open,** so `empty` can say “Looking…” while the app asks, and “No matches” when nothing came. The same holds for `results` and `filter`.
- **Small things in their place.** A closing drawer keeps its arrangement as it slides away. The notice in a property row stands clear of the field's ring. A log's mark stands by the first row of a long line. A status that is round stays round in a theme with square corners. A skeleton has an outline in forced colours.
- **A question looks like a field, and a group of fields has a hairline.** A `<fieldset>` without a class had the browser's grooved frame and a legend larger than every label. Holding only radio buttons or checkboxes it is now drawn as one more field; holding fields, or another `fieldset`, it has the house's line. New: `--ins-fieldset-*`.
- **A pane's head stays in view while the pane scrolls,** with the name, the tabs and the button that closes, as a dialog's does. What the keyboard reaches is brought clear of it, also where it takes three lines in a pane of 300 px or more, and in a low window it scrolls with the rest.
- **An inspector keeps room for its values.** A side pane that holds property rows is never narrower than a name, a short value, a unit and a reset need, so a splitter drawn all the way in no longer leaves a field with no room for its number.
- **In a narrow tree the name comes before the code.** The code is cut short first, where a name could be left one pixel wide.
- **A long word breaks in a heading,** so that one German title no longer makes a phone's page scroll sideways. From twelve letters it takes a hyphen where the page says its language and the browser knows it, and there it breaks in a table row's name too.
- **A solid button shows that it is pressed,** also under a finger. Held down it takes a new role, `inkDeep`, one step past the pointer's ink, as every other button does. The build measures `onInk` on it.
- **A select's arrow is the chevron of the other marks,** in the second grey, in Chromium and WebKit. Firefox keeps its own. New: `--ins-field-arrow-*`.
- **A count stands apart from its name in a tab, a legend and a heading** as it does on a button. New: `--ins-count-inline-margin-inline-start`.
- **An accent written apart,** as a name copied from a Mac's files has it, is drawn in the house font in Chromium too, where the whole letter went to another font.
- **The lines hardly move when the house font lands.** Until then the page is written in Helvetica, Arial or Georgia, drawn to the same width, where the computer has them. Firefox does not use them. An app with fonts of its own is as it was.
- **Advice for a brand near red:** the guide says how to put the focus ring in the ink, so that it is not taken for a refusal, as the example app does, and how to make a plain note grey, so that it is not taken for a danger.

## 0.5.5 — 2026-12-21

- **A brand colours selection, not the main action.** The accent is ultramarine, `blue.600` pinned at `#403cc4`, hue 276 where it was 250 and `#0a6fb8`. In dark it is the pale step, `blue.200` (`#a4b0f7`): `accent`, `accentStrong` and `accentDeep` are re-pointed from 400, 300 and 200 to 200, 100 and 50. The solid button is drawn in three new roles, `--ins-color-ink`, `--ins-color-ink-strong` and `--ins-color-on-ink`, near-black in light and pale in dark, and the gate measures them. The button's solid properties (`--ins-button-solid-color`, `-background-color`, `-border-color` and their `hover` and `active` twins) now read the ink; a pressed toggle keeps the accent.
- **Density is the app's, and no longer compounds.** The page's text style is written on `body` and the host, not the root, so `--ins-font-size-md` no longer moves the rem. `--ins-size-control: var(--ins-quanta-lu-29)` with `--ins-font-size-md: var(--ins-quanta-fi-13)` gives a 29px control and 13px text; the default stays 34px. The studio opts in.
- **Selection tells focus apart.** A selected tree row or list box option is the full accent while its tree or list holds focus, and the tint with an accent bar otherwise; a table's selected row, the one whose first cell holds a checked checkbox, takes the tint and the bar. Re-pointed: `--ins-listbox-option-selected-color`, `-background-color` and `-hover-background-color`, from the accent to the tint; the accent moved to `selected-focused`, and `selected-focus` to `selected-focused-focus`. Removed: `--ins-tree-row-padding-block`; a row is at least `size.control` high.
- **The tree's tag and code step back:** no pill, no outline, the second grey, the code at the code style's 13px; on the focused selection they take its ink.
- **Tags are outlines,** in the second grey with a hairline and no fill: `--ins-tag-color` and `--ins-tag-background-color` re-pointed, `--ins-tag-border-color` and `-border-width` added.
- **Amounts end-align.** A table cell that holds one `<data>` aligns at the end in tabular figures; a header takes `class="numeric"`, which a cell with a bare number may take too.
- **Nothing runs past a phone's width.** A tab strip scrolls inside itself, and `tabs.ts` brings a focused tab wholly into view; a breadcrumb's names wrap within themselves; pagination's figures are tabular; a segmented group's hidden legend no longer widens a page; long list box and combobox options stay in their box, and the chosen one wraps; an empty state takes its parent's width and shrinks its icon and words below 20rem.
- **The pane's head.** A long path ends in an ellipsis before the head's controls give way, in the code style and the second grey (`--ins-pane-head-path-color`, `-font`). The splitter's grip is centred in right-to-left.
- **Properties.** A value with no unit spans the unit's column, so every reset stands in one column.
- **Cards in a list share one rule,** when their parent asks for it with `class="cards"`; elsewhere, in a grid or a row with a gap, every card keeps its edges. A heading after a card keeps a gap (`--ins-card-adjoining-border-radius`, `--ins-card-followed-margin-block-start`).
- **The warning.** The toast has `class="warn"` (`--ins-toast-warn-border-inline-start-color`).
- **Busy and loading keep their size.** A button with `aria-busy="true"` keeps its width and shows a ring, still under reduced motion, and on a pressed toggle in the colours of the accent (`--ins-button-busy-*`). A skeleton bar sits in a full line box, so a loading card is as tall as the loaded one.
- **Marks on the first line.** A checkbox, a radio or a switch is centred on its label's first line, and a disclosure's marker is a drawn chevron there, mirrored in right-to-left, no longer the browser's triangle. A checkbox and a switch show `:user-invalid` in the danger colour.
- **Layers.** A dialog's and a drawer's header and footer stay in view while the body scrolls. A modal drawer has no shadow, as a modal dialog: `--ins-drawer-box-shadow` is removed. A menu's shortcuts and submenu marks share one edge, and an icon-less item aligns with its neighbours' words. Menus and popovers flip both ways. A tooltip keeps 8px from the viewport's edge.
- **The calendar.** The focus ring lies on the day's edge, a new step of the ring, `--ins-ring-edge` (0px), and the day in focus is drawn above its neighbours, so the ring is never covered; a chosen day that is also today keeps both marks.
- **One rule, not two:** details after details, and hr after hr.

## 0.5.1 — 2026-12-21

- **`insufferable build` runs from the package again.** Since 0.3.0 the theme imports `scripts/palette.mjs`, and the package's `files` left it out, so 0.4.0 and 0.5.0 stopped on the first build with `ERR_MODULE_NOT_FOUND` in every app that installed them. It is shipped now, and a test holds that every script a shipped script imports is shipped too.

## 0.5.0 — 2026-12-20

- **The house serif is IBM Plex Serif, and code has a font of its own, Geist Mono.** The display and the title, `h1` and `h2`, are set in Plex Serif at 500 where they were set in Fraunces; code, `samp`, `pre`, a log's time and a property's name are set in Geist Mono where they took the platform's own monospace. An app that uses the kit's fonts sees a different serif and a real monospace. Its `fonts/` folder changes too: the `fraunces-*.woff2` files are gone, and `ibm-plex-serif-*.woff2`, at one weight, and `geist-mono-*.woff2`, variable, come, upright and italic, in five and six character sets. An app that names its own serif or monospace in its config keeps it.
- **Code takes the weight of the text around it.** Geist Mono ships every weight from 100 to 900, so code in bold text or in a heading is drawn in a true face of that weight, not thickened by the browser.
- **A property's name is in the code style.** `ins.properties.name` reads `ins.typography.code` where it set only the monospace over the label style, so the name is now regular, 400, where it was medium, 500, at the same 13 px, with the normal line, 1.5, where it had the snug one.
- **A text style's letter spacing is read.** `@toghen/postcss` 0.2.1 writes it beside the `font` shorthand wherever an element reads a style, so the display and the title are tracked −0.5px, as their tokens always said, and the caps 0.5px. The test of what is declared and never read passes.
- **The library's drawings follow the browser.** The log line's time, a property row's name and a choice row's description are drawn in the code style, and the display and the title in Plex Serif Medium, the weight the browser draws. `@toghen/figma` 0.1.22 starts `figcraft-cli` headless by itself, so `scripts/figcraft-cli.sh` is removed: given the same flags twice, `figcraft-cli` would not start. The tracked library, `figcraft/insufferable.figcraft`, is synced: three layers it held changed, the breadcrumb's current label and the toast's two members, are written from the drawings again, and a second plan asks for nothing.
- **Smaller.** The package is about 928 000 bytes packed, where it was 1 228 272: the serif's one static weight weighs less than a variable font with every axis, and no woff fallback is shipped.

## 0.4.0 — 2026-12-19

- **A key is a keycap.** `<kbd>` is drawn as a cap, by its own stylesheet and its own tokens, `ins.kbd`; a `<kbd>` that holds one `<kbd>` per key is a chord, and only the inner ones are drawn. No class, no script. It left the monospace of `code`, `samp` and `pre`, so a page that wrote a key in running text changes its look: the cap is `size.icon` (21 px) tall, taller than a line of small print.
- **Every element has a document beside its code,** `src/components/<element>.md`, and the package ships them. A basic element's document has the same eleven headings, from what the element writes to what is not built; its figures follow their tokens, and a test holds both.
- **Every stylesheet has a page of its name in `dev/`,** on one frame, `dev/page.css` and `dev/page.js`: the scheme, the direction and the theme are three switches on every page, the markup stands under every sample, and every command is written to one log. A basic element's page has seven sections, from its anatomy to its events. New pages: `count`, `kbd`, `log`, `meter`. The index is a map of the three groups; the demo takes the frame, and with it the theme, so the themed page, `dev/theme.html`, is removed.
- **Six tests hold the standard,** in `test/standard.test.ts`: a page for every stylesheet, a document for every basic element, its headings, no colour by hand on a page, every figure agreeing with its token, every class variant a row of its page's state table, the seven sections.
- **Corrected in the documents, against the code.** A dialog that is not modal is opened by the app's script with `show()`: the platform has no `show` command. A tab or a toolbar button with `aria-disabled="true"` still sends its command when clicked; only the default refuses it. A group of disclosures that share a `name` keeps at most one open, and the reader may close them all.
- **The drawings, and the library synced.** The count and the key have a component file; the field's draws the select and the textarea beside the input, on a new axis, `control`, so its eight members of before are gone and an instance of one loses its variant. The log line's time is drawn in the sans: FigCraft has no font for `ui-monospace`. `pnpm figcraft` starts FigCraft without a window through `scripts/figcraft-cli.sh`.
- **Mended in the kit.** A checkbox or a radio keeps its size beside a label that wraps. A field is as tall as a button, `size.control` (34 px): its edge comes out of its padding, so its text stands 1 px nearer the edge, and a list box is 2 px shorter. A list disabled by `aria-disabled` greys its options, and a disabled field its placeholder. A menu item under the pointer takes the sunk ground, which shows in dark where the fill did not; the menu's separator is drawn across it; the menu writes its label again each time it opens. The tooltip is no wider than its token, `size.measure.1` (199 px). A pane's header grows with what wraps in it. A hidden button is not drawn. The icon warns once of a name it does not ship. A chip's remove button, held down, takes the deep fill.
- **A `commandfor` the app wrote stands,** in the toolbar, the tabs and the table: each element rewrites only the one it wrote itself. The toolbar and the tabs follow `aria-controls` when it changes.
- **The contrast gate holds eleven more pairs:** the focus ring on the raised, the sunk and the deep grounds, and the callout's text, links and bar on its danger and warn tints. An app's theme that sets `warnTint` is now measured on it.
- **A key in a chord stands apart from the sign,** by `kbd.chord.gap`, and a chord wraps between its keys.
- **The frame.** A state table wider than the page scrolls in a region with a name and a tab stop. A column takes the class `fill` to give its children its width. The frame's rules reach only the header it writes.
- **The studio benchmark,** `dev/studio.html`, is drawn in one shadow root, names the studio piece each block stands for, and lists what the kit's parts could not do.

## 0.3.0 — 2026-12-18

- **The tokens are in four layers, and eleven rules hold them.** Primitives, scales, roles and elements: an element's token is an alias of a role or of a scale, reads its own family, is keyed by a logical property, and nests its sub-elements. A stylesheet reads tokens of its own element only, and names no colour but `currentColor` and no easing by keyword but `linear`. `test/rules.test.ts` holds the rules and names the token that breaks one.
- **Breaking: names changed.** An app that sets one of these custom properties, or overrides the token behind it, renames it. A sub-element that was only nested, as `ins.dialogHeader` to `ins.dialog.header`, changed its token's path and not its custom property.

  | Was | Is |
  |---|---|
  | `--ins-color-text-3` | `--ins-color-text-disabled` |
  | `--ins-border-inset` · `outset` | `--ins-ring-inset` · `outset` |
  | `--ins-size-hint` | `--ins-size-measure-1` |
  | `--ins-size-toast` · `list` · `side` · `dialog-small` | `--ins-size-measure-2` |
  | `--ins-size-measure` · `side-max` | `--ins-size-measure-3` |
  | `--ins-size-dialog-large` | `--ins-size-measure-4` |
  | `--ins-motion-hint-hide` | `--ins-motion-fast` |
  | `--ins-motion-toast` | `--ins-motion-medium` |
  | `--ins-motion-hint-show` · `drawer` | `--ins-motion-slow` |
  | `--ins-typography-tag` | `--ins-typography-caps` |
  | `--ins-typography-dock` | `--ins-typography-caption` |
  | `--ins-icon-button-…` | `--ins-button-icon-…` |
  | `--ins-avatars-…` | `--ins-avatar-stacked-…` |
  | `--ins-breadcrumb-current-…` | `--ins-breadcrumb-page-…` |
  | `--ins-toasts-…` | `--ins-toast-region-…` |
  | `--ins-…-border-bottom-…`, on the table and the tabs | `--ins-…-border-block-end-…` |
  | `--ins-spinner-border-top-color` | `--ins-spinner-border-block-start-color` |
  | `--ins-log-time-font-family` | `--ins-log-time-font` |

- **New roles.** The focus ring, `ins.ring`: colour, width and two offsets, read by every outline. Five colours: `text.disabled`, `fillDeep`, `sunk`, `pasteboard` and `okTint`, the grounds measured for contrast with the text they carry. Three text styles: `caps`, `caption` and `code`. Four measures, `ins.size.measure.1` to `4`, in place of a width named after each surface. Three paces, `ins.motion.fast`, `medium` and `slow`, and one easing, `ins.motion.ease`. The sizes `icon`, `iconLarge` and `grip`, and the steps `space.0`, `border.0` and `radius.0` for nothing.
- **A placeholder is the quieter text,** `text.2`, and no longer the disabled grey, so it keeps 4.5:1. It is the one value that changed among the custom properties that kept their names.
- **Every token says what it is for.** A description on each role, each step of a scale and each group of an element; the palette's steps are described by `pnpm palette`, from words kept in its config, and an app's generated palette carries them too.
- **An app's override of a palette step that its palette does not hold stops the build,** naming the path and the steps that exist.
- **Toghen moved:** `@toghen/postcss` 0.2.0 and `@toghen/lib` 0.2.2. The stylesheet they write is the same, byte for byte.

## 0.2.0 — 2026-12-18

- **An app may live in one shadow root, and the kit goes with it.** The tokens, the page's text and the button rules are written on `:root, :host`; the build writes `fonts.css`, the faces alone, for the document to link, and the package exports it; the shell, the tree, the table and the calendar look in their own tree. `dev/shadow.html` is the proof. Nothing changes for an app in a document.

## 0.1.2 — 2026-11-07

- **The workflow takes its pnpm from `packageManager`.** The 0.1.1 run stopped at the pnpm setup, which refused a second version named in the workflow, so 0.1.1 is a tag with no package behind it. Nothing else changed.

## 0.1.1 — 2026-11-07

- **Released by tag.** A tag `vX.Y.Z` publishes to npm from the GitHub mirror, with provenance; `scripts/release.sh` checks that `package.json`, the tag and this file name one version, then pushes. Codeberg is the source and one push reaches both remotes.
- **A licence, MIT**, and `package.json` names the repository, the homepage and where to file a bug.

## 0.1.0 — 2026-11-07

Published by hand, the first version.

- **Elements.** Calendar, combobox, icon, menu, shell, splitter, table, tabs, toolbar, tooltip and tree as web components, with the helpers an app's own element imports: keys, commands, dates, colour.
- **One stylesheet from W3C design tokens**, resolved by Toghen and written with `@toghen/postcss`, in the layers `ins.tokens`, `ins.base` and `ins.components`, light and dark by `light-dark()`.
- **An app is wired from one `insufferable.config.json`.** `insufferable init` writes a starter; `insufferable build` composes the app's resolver over the system's, generates its palette from a brand hue, writes its stylesheet, fonts, scripts and types, and stops by name on a mistake: an unknown key, a bad prefix or icon name, a missing file, an `ins.*` token the system does not define.
- **Icons are a font cut from SVG**, Tabler's outlines through unstroke, each icon's name a ligature so it reads in Figma and FigCraft. An app names the icons it uses, adds its own SVGs beside its config, and gets `<prefix>-icons` in woff2 and TTF.
- **The FigCraft library** is synced from the tokens and the component files with `@toghen/figma`.
