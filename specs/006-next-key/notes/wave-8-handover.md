# Wave 8: handover

The last wave: the check of what is copied, three loops left by wave 7, the words, the recipes, and a fresh reader over all of phase 3.

## 8.1 The seventh check

**Received.** The kit at `9eecb0d`, clean, and `shared-standard.patch`.

**Done.** The patch, with `git apply --reject -C1`; the two refused hunks typed buttons that wave 5 had removed, and the `.rej` files they left were deleted. Then by hand:

- `specs.md`: seven tests hold the standard, with this one's line.
- The new test reads the eight attributes that name another element, in the documents and in the pages.
- What it named is mended: `dev/button.html`, `dev/demo.html`, `dev/index.html`, `dev/kbd.html`, `dev/status.html`, `dev/studio.html` and the example app.

**Checked.** One reader broke copies of the pages in every way the test claims to catch, and it caught each. It does not catch a name inside a fence marked other than `html`, nor a heading that a script writes; it says so.

## 8.2 The three loops

Each woke for ever an app that watches one attribute and replies by writing another. None is met by an app we know. They are tried by `probes/element-actions-lead.mjs replies` (the icon) and `probes/element-values-lead.mjs --built` (the calendar and the combobox).

- `icon.ts` writes `role` and `aria-hidden` only when they differ.
- `calendar.ts` draws nothing when the month it would draw is the one that is there.
- `combobox.ts` draws an open list again only when something it is drawn from has changed: the options, the field's words, and the app's `filter`, `empty` and `results`.

**Repaired, after two attacks.** The first combobox mend compared the options alone, and left an old count when the app changed its phrase. The second left a new field, put in the old one's place while the list was open, without `aria-activedescendant` in Firefox and WebKit; the element now tells it.

## 8.3 The words

`CHANGELOG.md`, `manual.md`, `guide.md`, `README.md` and `decisions.md` say what the kit does now. A reader did what each new sentence says; what was untrue or too wide was corrected, among them the manual's calendar beside a date field, which stayed on the wrong month until its `month` is taken off.

## 8.4 The recipes and their scripts

Six agents, each with a group of recipes: every sentence read against the finished kit, every line of code that cured a fault since mended taken out if the page holds without it, and every script run.

**What came out.** The kit does these jobs now, so the reader of a recipe no longer writes them:

- One you never stocked: the listener for Escape and for the keys of an input method. What else: the same advice.
- Put me back: the script that remembered the button behind a menu's dialog.
- Place, answer or view: the hand-drawn current link; and its address lines now refuse a hidden tab as they refuse a disabled one.
- Whose value, Let me have it back and All of these: a line or two of layout in the pages.

**What stays,** each tried without: the focus given back by a shell's own Close, the focus line of a dialog in WebKit, the held Enter's guard, the sticky row header.

**The scripts.** All eighty-eight that a recipe names have a result, and so do some of the thirty-eight that none does. All that try the finished kit hold, in three engines. Fourteen were left as they were, or put back, and say on their first line that they are about the kit before phase 3: they hold on that kit and not on this one. `recipe-tell-me-what-happened-count.mjs` stops, because it counts places in practical-pig, which has moved on; it says so.

## 8.5 The fresh readers

Five readers, each with a family of elements, none of whom had seen the plans: from the changelog's promise to the running kit, in Chromium, Firefox and WebKit, against 0.5.5. They looked where two elements meet, which no wave had done.

**One fault was new.** Without `interestfor`, in Firefox and Safari, a hint now lets the pointer rest on it, and so it lay over the next button of a column, or the next item of a menu, and kept the press from it. In every browser a hint that lies over another control now goes as the pointer comes to that control. Chromium, whose hints are its own, had the same fault before phase 3.

**The others were in 0.5.5 too, and are mended.**

- A toast in a drawer was cut at the drawer's edge and scrolled away with what the drawer holds. The drawer at rest had a `translate` of nothing, which made it the box of what is fixed inside it; now it has none.
- A popover that holds only an empty state was 98 px wide, a letter or two to a line. It takes its greatest width.
- A busy button in a dock or a pagination drew its words through the ring: their colour outweighed the button's rule.
- A dock's button that is `disabled` or `aria-disabled` looked like one that works. Four new properties: `--ins-dock-button-disabled-color` and `-background-color`, and the two under `--ins-dock-button-open-disabled-`.
- A combobox's list ran past a low or zoomed window, with the option a key had reached out of sight. It is no taller than the room on its side.
- A combobox far down a pane, or at the end of a wide table, made the page itself scroll, by its unseen count.
- In a property row a `textarea`, a meter, a progress bar and a combobox did not take the room of a missing unit.
- The guide's sample for a shadow root, `dev/shadow.html` and `dev/studio.html` failed in WebKit, which has no CSS module scripts. They fetch the sheet.

**Words added.** The combobox's `disabled` options and its count, and the new answers of `comboboxAction` and `treeAction`, in the changelog; what Back does to a combobox's word; a colour role goes in `light` and `dark` and not in `tokens`; the files the package does not hold; `warnTint` and `kbd` in `specs.md`.

**Checked.** `probes/elements-meet-lead.mjs`, new, tries each of these meetings: it holds on the finished kit in the three engines, and each part fails on the kit as wave 7 left it, but for the shadow root's, which fails there in WebKit alone.

## Attacked in turn

A repair is new code. Three agents attacked the repairs of 8.5, and two the repairs that followed. What they broke is mended, and each mend has a line in `elements-meet-lead.mjs` that was seen to fail without it.

- **The combobox's unseen count.** To keep it from lengthening the page, the element itself was positioned; then a combobox was painted over a table's sticky header. The count alone was fixed; then, inside a wrapper with a `transform` or a `filter`, it lengthened the page again, and Chromium printed blank sheets. Now it is fixed in a corner, and does none of these.
- **The option reached could be out of sight.** WebKit puts a list back to its start a frame after placing it, so in a small dialog Up opened the list with its last option reached and not shown. The whole check met it once in some eight runs, and it was worth asking why. The list now keeps the option in view whenever its own height changes, also as the page scrolls or the window is made lower.
- **A shut combobox went on naming the option last reached,** in `aria-activedescendant`, after any change inside it. It is written only while the list is open.
- **The combobox's field did not fill its box in a property row,** though the box took the unit's room.
- **The hint.** It went as the pointer came to rest on it, when its own button stood in a tree's row or in a label. And it kept the press from a second button that names the same hint, and from a splitter. It now remembers which control raised it, from the platform's own `beforetoggle`, and gives way to every other one. For a while it gave way to whatever takes the focus: that sent it away over a tab's panel, a log and a heading, where the pointer must be able to rest on it.
- **A quick hand lost the hint,** in Firefox and WebKit, since 0.5.5. The pointer that leaps from the button to its hint, and touches nothing between, was taken for one that moves within the button. Found by the check of the panel, which was written for something else.
- **A popover whose empty state is hidden** took its greatest width too. So did one with a combobox in it, as soon as nothing matched, since the line that says so has the class `empty`. Now only a `<section>` or a `<div>` with that class counts, when it is not `hidden`.
- **The new sample for a shadow root asked for its fonts beside the page** in WebKit. The sheet is told its own address, with `baseURL`.
- **A chip's remove button that is unavailable looked like one that works,** as the dock's did, and as in 0.5.5. Two new properties: `--ins-chips-chip-remove-disabled-color` and `-background-color`.
- **Three old faults of the hint are cured with it.** In Firefox and WebKit one hint named by several buttons stayed by the first. In every engine a button that is removed left its hint in the window's corner. And a button drawn after its hint was never described by it.
- **Two older checks were wrong, and the kit right.** `element-actions-lead.mjs` compared a plan of December with today's pages, which show what was built since; it now takes the pages of its own commit. `recipe-let-me-have-it-back-page.mjs` read the page before the form had been sent.
- In words: when a second `change` comes; the busy button's bare words in forced colours; what a face declared in a shadow root does. Chromium and Firefox do not ask for its file. WebKit asks for it and counts it, and still draws an empty box. Two agents disagreed on this, and a picture settled it.

## Checked at the end

On a built copy of the tree as it is committed, in Chromium 153, Firefox 155 and WebKit 26.6, one after another:

- **Every wave's check:** the common ground, the elements one by one, the records, the panes, the news, the places, the names, the tabs. No line fails.
- **`probes/elements-meet-lead.mjs`,** new, for the places where two elements meet and for every mend above: 369 lines hold. Each part was seen to fail on the kit before its mend.
- **Six of the recipes' longer scripts,** again after the last mend.
- **`probes/element-actions-lead.mjs`** builds its own kit of December, so it ran before the last two mends, and holds.
- **The repository:** build, types, 119 tests, 2,693 links.
- **The author's apps, on copies:** giufà builds and passes its 239 tests; practical-pig's stylesheet and the BelType studio build. Tabularius was opened in the three engines before the last mends of the hint and the combobox, and not after.
- **The FigCraft dry run** ends with no error.

**What it teaches.** The older checks look at one element at a time, and nearly every fault of this wave lived between two. And a line that fails once in eight runs is worth asking about: it was the kit, and not the check.

## Guessed

Nothing.

## Left

**For the author to decide**

- **A colour role in a `tokens` file is ignored without a word.** The guide now says so. The build could stop instead and say where the role belongs: a change for an app that has such a file today.
- **The FigCraft library is not synced.** The dry run passes. The real one needs `--allow-breaking`: eleven variables move, and the sets of the checkbox, the list box's option, the switch, the tree's row and the dock's button are drawn anew, so that an instance of an old member loses its variant.

**Known, and left**

- **A dialog written inside a dialog or a drawer opens in the window's top corner.** Stacked dialogs are among what is not built. Write it after the other.
- **In Chromium one Escape closes a hint and the dialog under it.** The browser's own. `tooltip.md` says it.
- **A hint may lie over the row, the parent row or the summary that holds its own button,** and there it keeps the press. It must let the pointer rest on it somewhere, as WCAG asks.
- **In WebKit a press on a hint that lies over a menu closes the menu,** as at 0.5.5.
- **A hint blinks where an app draws its button again and again** under a resting pointer: a new button is another control.
- **An empty state in a closed fold, or hidden by the app's own class,** still widens its popover. Hide it with `hidden`.
- **In Firefox a hint inside a shadow root keeps the press from a control of the page outside,** which the root cannot see from within.
- **Going wide, the browser sends `change` for a word half written in a pane that was over the others.** `shell.md` says it.
- **A toast already in a `drawer start` jumps** from the drawer to the window's corner as the slide ends, and back as it closes. A drawer opened with `show()` in WebKit slides from the wrong side, as before, and now ends in the right place.
- **A part that reads right to left in a page that does not,** in Firefox: a menu, a popover and a combobox's list stand up to 68 px from their place. The same at 0.5.5. A whole page right to left is right in the three engines.
- `dev/count.html`, `dev/popover.html` and `dev/type.html` scroll sideways at 320 px, by a long button that does not wrap and a table with no box of its own. The same at 0.5.5. The pages', not the kit's.

**Not tried, by anyone:** a screen reader, an installed Firefox or Safari, a phone, a finger, a real contrast theme, a printer, an input method beyond Chromium's own imitation.

## For the release

**Superseded.** Phase 4 tried each line below on both kits. Six were wrong or too wide, and two changes were missing. The list to use is [*On upgrading*](../../../CHANGELOG.md#on-upgrading), at the head of the changelog. This one stays as it was written.

What an app built on 0.5.5 must do or look at, gathered by one agent from the unreleased part of the changelog and not tried again line by line.

- **The build may stop:** a colour of the app's that breaks a pair, or is see-through; a token file that names `ins.divider.adjoined`; with `out`, an icon not drawn on `0 0 24 24`.
- **Code that calls the kit:** `ComboboxState.hasText` and `ComboboxAction.clear` are gone, and Enter with no option reached has a new answer; `treeAction` answers Space; with `filter="none"`, set `empty`.
- **Code that listens:** a menu is closed when its item acts, so empty it on `toggle` and not before; review what answers a press on a button with `aria-disabled`; a toolbar's button that spends itself takes `aria-disabled`, not `disabled`; look a generated thing up inside its element, or give it an `id`.
- **Markup:** `type="button"` on a chip's button; the choosing box of a table in the first cell; rows filtered with `hidden`, not a class; a text field out of a menu, into a popover; a dead page link with no `href`; a `<bdi>` round a foreign name that ends in a full stop, and a `<data>` in a heading in any `<header>` is a count; the words of a log's line in one element; no mark of your own on a refused question, which now has the kit's.
- **Styles of the app's own:** a `button` rule in the layer `ins.components` now wins; a layer of its own is declared after `ins.last`; an unlayered `display` needs `:not([hidden])`; an outline in a layer is lost in forced colours; `th[scope=row]` no longer takes the header's look; a short `hr` needs `margin-inline: auto`; a dock without its padding cuts the focus ring; `pre` folds, so a text in columns says otherwise; a row of fields that could not wrap is let wrap; `--ins-status-border-width` reaches `off` alone; with `--ins-pagination-item-current-…`, set the colour under the pointer too.
- **To look at:** a calendar, where only today and the chosen day have an edge; a menu that already has `aria-current`; whatever carries `hidden` and used to show; a closed fold, which now prints open; a toast, which does not print.
