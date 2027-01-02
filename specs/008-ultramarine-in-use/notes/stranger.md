# The neighbourhood tools page, built with insufferable by a stranger

The stranger is a Sonnet agent that had never seen the repository. It had the packed kit, the published documents and a browser, and one task: forty tools that a neighbourhood lends, to be found, corrected and saved after a look at the changes. [Its page](../stranger/first-page.html), and four of its pictures in [the same folder](../stranger/).

Forty tools. A search box, a plain table of fields, "Was 2" under a changed number, a bar at the bottom with "Review changes", and a dialog with Was and Will be before anything is saved. Saved in the browser's localStorage, with CSV download and load.

Know this before using it: the phone and the desk do not share the list. The CSV is the only bridge. The page says so, folded away at the bottom. Nothing records tools going out or coming back.

## 1. Documents opened, and guesses

In order: the head of browser.mjs, README.md, docs/README.md, docs/recipes/README.md, guide.md, then from src/components table.md and field.md, the recipes table-or-grid, late-empty-or-failed, what-a-form-does, manual.md, dialog.md, button.md, the recipes filters-beside-a-list, decimal-numbers, what-a-refused-form-keeps (start), delete-or-undo (start), a-page-changed-by-script, focus-and-keys, names-and-announcements, where-a-message-goes, then status.md, callout.md, empty.md, src/base.css, src/last.css.

Wanted and not there: specs.md, decisions.md, dev/table.html, dev/field.html, the Codeberg pages.

Guesses:
- That a table outside insufferable-table would fill its width. It does not.
- How to show "changed, not saved". I used the warn status mark and words.
- Text field or number field for a whole number in a table. I used text with inputmode="numeric".
- Where Save lives for a list of forty. No page says. I made a sticky bar.
- What Enter should do. The recipe says it saves the table. Here it opens the check.
- details, and data as a count: used from memory of the other pages, without opening disclosure.md or count.md.

## 2. My own CSS

Placing things on the page
- `body { max-inline-size: 40rem; margin-inline: auto; padding-inline: var(--ins-space-3) }` : a readable column, centred, not touching the phone's edge.
- `#list table { inline-size: 100% }` : the table fills the column. (Also a correction: a bare table stops short.)
- `#bar { position: sticky; inset-block-end: 0; display: flex; flex-wrap: wrap; align-items: center; gap; padding-block; background; border-block-start }` : Review stays in reach; the ground and line keep rows from showing through.

Aligning ordinary controls
- `#bar p { margin: 0 }` : the status line sits level with the button.

Making real words fit
- `th[scope=row] { hyphens: auto; overflow-wrap: anywhere }` : a long German word made the page 541px wide at 390, and hid Was and Will be in the dialog.

Showing the focus: none in CSS. One rule in the script: scroll a tabbed field out from under the bar (WebKit).
Showing a state: none.
Correcting something ugly or wrong in the kit: none beyond the two noted above.

## 3. Looking at it as the person who lends the tools

Reads at once: the three columns; "Was 2" under the 70; the dialog's Was and a bold Will be; "Big change: +68. Is it right?"; "Save 3 changes" saying how many. Light and dark both read well, and the focus ring is clear in both. These must not be lost: the field ring, the status shapes (they tell without colour), the dialog that needed no script to be a dialog, and the dark scheme for free.

Read twice: "Review changes 0" (a nought on a button). "Was 4. 2 are out." The warn triangle on every change, even a right one, looks like something is wrong. "We have 1" with "Out 2" is only said in words.

Looks unfinished: the focus box around the dialog's title is the browser's, not the kit's. The names wrap into a thin column in the dialog on a phone. The file button is the browser's own grey one, dim in dark. The narrow search box above a wide table.

Wished the stylesheet did: a changed look for a field; a bar that stays at the bottom and keeps the focus clear; long words breaking in cells; a table that fills its place; less padding in a dialog on a phone.

Still rough in my page: "Skip to the Save button" is my patch for thirty Keep buttons. No plus and minus buttons for the shed; you retype the number (it is selected on focus).

## 4. Not checked

A screen reader. A real phone, its keyboard, and whether the sticky bar and keyboard get along. An installed Safari, Chrome or Firefox (only Playwright's). Forced colours, print, 200% text, right to left. Firefox and WebKit were not run in dark or at 1280. In WebKit the dialog was worked with Option+Tab. The CSV was only round-tripped; no spreadsheet's own export was tried, and a file with a header in another order or a decimal will lose rows without saying which. Two tabs open at once. The last changes (skip button, wrapping in the dialog) were looked at only at 390, light.

## Findings, heaviest first

1. **A long word in a cell widens the table, and in a dialog hides the columns.** Weight: stops somebody. Owner: table.md / table.css. Evidence: at 390, thirty changes, the dialog scrolled sideways and Was and Will be were off screen; without my rule the page was 541px. Change: let table cells break long words (overflow-wrap), or say so in table.md. Tried: hyphens and overflow-wrap on the row header. Harm: people who want a wide table of figures to scroll, not break.
2. **In WebKit a tabbed field lands behind a sticky bar, even with scroll-padding.** Weight: slows somebody (they type blind). Owner: the recipe focus-and-keys, or a new one on a bar that stays. Evidence: 34 of 40 tabs at 390. Tried: scroll-padding-block-end (fixed Chromium and Firefox only), then a scrollBy on focusin (0 of 40 in all three). Harm: one more page to keep; a script workaround may age.
3. **Nothing says how to show "changed, not saved", or how to review before saving.** Weight: slows somebody. Owner: field.md and a recipe. Evidence: field.md has invalid, disabled and held; table-or-grid has Enter save at once. Tried: status warn plus "Was 7", and my own dialog. Harm: those who keep the kit to states the platform has.
4. **A long dialog gives no short way from its title to its buttons.** Weight: slows somebody. Owner: dialog.md. Evidence: autofocus on the safe button (Back, at the foot), as dialog.md advises, scrolls the title and first rows off on a phone; autofocus on the title puts thirty Tabs before Save. Tried: autofocus on the title and a skip button. Harm: dialog.md would grow a case most dialogs never meet.
5. **A title with autofocus gets the browser's focus ring.** Weight: looks wrong. Owner: base.css / dialog.md. Evidence: blue square ring on the h2, unlike every other ring. Tried: left it. Harm: those who want no ring on headings would have to choose one.
6. **A table in a dialog on a phone is squeezed.** Weight: looks wrong. Owner: dialog.md. Evidence: 34px padding each side plus cell padding; "Hammer drill ..." took six lines, though dialog.md offers "large" for a table. Tried: dropped my Undo column and put Keep under the name. Harm: those who like the airy dialog.
7. **A bare table does not fill its place.** Weight: looks wrong. Owner: table.md. Evidence: at 1280 it ended at 905px while the bar ran to 960; table.md says the table fills the width only under insufferable-table. Tried: inline-size 100%. Harm: pages with small tables in running text.
8. **Whole numbers in a table: the advice pulls two ways.** Weight: slows somebody. Owner: decimal-numbers.md. Evidence: it says type="number" for a small count; table-or-grid says a text field in tables; manual.md's one more / one less uses stepUp, which needs a number field. Tried: text with inputmode="numeric" and no steppers. Harm: none I can see, beyond another row in a table.
9. **The file button is left as the browser draws it.** Weight: looks wrong. Owner: field.md. Evidence: dim grey "Choose File" beside the kit's buttons in dark; field.md lists only a replacement button under Not built. Tried: left it. Harm: those who want the platform's own control.
