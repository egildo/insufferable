# The editor: an afternoon in the studio

`dev/studio.html`, Chromium 153 alone, 1440 × 920 in light and dark, 1280 in light, 390 in light and dark (part of the steps), 1 January 2027. Scripts: [editor-walk](../probes/editor-walk.mjs) (the task, step by step), [editor-zoom](../probes/editor-zoom.mjs), [editor-measure](../probes/editor-measure.mjs), [editor-harm](../probes/editor-harm.mjs). Pictures are in the scratch folder. Nothing in the repository was changed but this file and those four.

At the default widths the work goes well. It goes badly when a pane is narrowed, and in small places where two things touch.

## Findings, the ones that matter most first

### 1. The Styles pane at its narrowest hides the value being edited (stops somebody)

- **Task:** narrow Styles to see more page, then change font-size.
- **Evidence:** 1440 light, End/Home on the splitter, pane 233 px. The font-size field is 26 px wide with 0 px for its value: "11" is not there at all. importo shows "130,72" and half a euro sign. The unit select has 11 px for "pt". "font-size" and "font-weight" break in two. `editor-walk … stylesNarrow`, `editor-measure`.
- **Whose:** a shared size, `size.sideMin` (`tokens/scales.tokens.json:305`), against the five columns of `fieldset.properties` (`src/components/properties.css:23`).
- **Change:** a pane that holds property rows is no narrower than they need: `#styles { min-inline-size: 18rem }`, or a larger `sideMin`.
- **Tried:** the 18 rem rule on `#styles`. All values read, names stay on one line, the splitter stops there.
- **Could harm:** raising the token instead widens the least width of every side pane, the tree and the log too, and the popover at 320 px (288 px still fits, not measured). The page rule harms nothing else but must be written by each app.

### 2. In a narrow tree the names vanish before the tags and classes (stops somebody)

- **Task:** find Paola Esempio with the tree narrowed; or just read a long name.
- **Evidence:** at 233 px the chosen paragraph's name is 1 px wide: the row reads "PARAGRAPH .name" and nothing else. Its section shows "P…". Ten names are cut. At the default 322 px three are cut ("Energia Esempio …", "Come si compo…", "00000 Borgo Esempi…") while `#dettaglio` keeps its full room. No cut name has a `title`. `editor-measure`, `editor-walk … treeNarrow rest`.
- **Whose:** the element's own sheet, `src/components/tree.css:92-110`.
- **Change:** the code gives way before the name: `li > span > code { flex: 0 100 auto; min-inline-size: 0; overflow: hidden; text-overflow: ellipsis }` and `li > span > span { min-inline-size: 6ch }`.
- **Tried:** at 233 px the chosen name has 45 px ("Paola…") and the others 45 to 96; at 322 px only two names are cut, one by 1 px. The price: `#dettaglio` reads `#de…`, and at 233 px the codes are gone, one leaving a sliver of "#". A least width on the code as well was tried and was worse.
- **Could harm:** `dev/tree.html` at 390: the short class `.facts` became `.…`, which says nothing. The rule needs that second case settled before it goes in.

### 3. A long log line carries its mark half way down (slows somebody)

- **Task:** read the print log and see which line failed.
- **Evidence:** a six line error: its time is at y 195, its red square at y 245, four lines down, beside the middle of a path. The eye reads the first line as unmarked. Same on `dev/log.html` at 390. `editor-walk … logLong`, `editor-measure`.
- **Whose:** the element's own sheet, `src/components/log.css:29-31` (`align-self: center`).
- **Change:** the mark sits on the first line: `ol.log > li > small.status { align-self: start; margin-block-start: calc(0.5lh - var(--ins-size-dot) / 2) }`.
- **Tried:** square beside "Could not embed", light and dark. One line entries look as before.
- **Could harm:** `dev/log.html`, same page height, better in the narrow box.

### 4. A pane's head scrolls away with the pane (slows somebody)

- **Task:** read to the end of the log, then change pane or close it.
- **Evidence:** scrolled to the end, the head is at y -1094: no name, no tabs, no close. The sheet's own comment says a close control is "always where the pointer expects it" (`src/components/shell.css:10-15`). The inspector loses its tabs the same way on a low window or a phone sheet.
- **Whose:** the kit's sheet, `src/components/shell.css:54-62`.
- **Change:** `aside.pane > header, main.pane > header { position: sticky }` with the pane's ground behind it and `scroll-padding-block-start` on the pane.
- **Tried:** the head stays. It is not finished: rows run under it with a hard cut just below the title, so it wants some room below or a hairline.
- **Could harm:** a sticky head can cover a field reached with Shift+Tab, as dialogs did in Phase 4. Not measured. `dev/shell.html` was not re-read with this rule.

### 5. The conflict's notice paints over the focus ring of the field it is about (looks wrong)

- **Task:** correct the amount, which is the field in conflict.
- **Evidence:** the field ends at y 592.2, the notice starts at 592.2, the ring reaches 4 px below the field. Its bottom edge is gone. Light, 3×: `editor-zoom` amount-focus.
- **Whose:** `src/components/properties.css:36-40`: the row has no row gap, so the notice touches the control.
- **Change:** `fieldset.properties > div.property { row-gap: var(--ins-space-1) }`.
- **Tried:** the whole ring shows, dark and light, and the notice still reads as the row's.
- **Could harm:** `dev/properties.html` grows 15 px; a row with a "from .total" line under its value gets 5 px more air. Looked at, fine.

### 6. Nothing says where "Extend with" ends and "Type" begins (slows somebody)

- **Task:** move from the rule to the inspector.
- **Evidence:** the list's bottom edge and the top of the legend "Type" are both at y 539.1. "Type" reads as a caption under the list. "Rules" and "Amend" above have air and small capitals. `editor-zoom` group.
- **Whose:** `src/components/properties.css:21-28` (`margin: 0`) with the page's markup, `dev/studio.html:154`.
- **Change:** `label + fieldset.properties { margin-block-start: var(--ins-space-3) }`.
- **Tried:** the group reads as a group.
- **Could harm:** any form that stacks a field and an inspector gets the same 13 px, which I think it wants. A fieldset after a heading or a hidden legend is not touched.

### 7. The focus ring of the chosen tree row is broken at its start (looks wrong)

- **Task:** see that the tree holds the keyboard.
- **Evidence:** 3×, light: the selection bar, accent on accent, is drawn over the white ring and cuts its two left corners. At normal size the left end looks ragged. `editor-zoom` tree-focus.
- **Whose:** `src/components/tree.css:56-64`.
- **Change:** while the tree holds focus the bar says nothing, so leave it out: `@media (forced-colors: none) { insufferable-tree:focus-within li[aria-selected=true] > span::after { content: none } }`.
- **Tried:** the ring is whole. The bar comes back when focus leaves.
- **Could harm:** forced colours need the bar, hence the media query. Not seen in forced colours.

### 8. The narrow pane's close button drops to a second line (slows somebody)

- **Task:** narrow Styles, then close it.
- **Evidence:** at 233 px the head is 62.6 px high: tabs, then the × alone below. The sheet says buttons "never wrap down" (`shell.css:12-15`).
- **Whose:** `src/components/shell.css:76-78`: tabs in a head may not shrink.
- **Change:** `.pane > header > insufferable-tabs { flex: 1 1 0; min-inline-size: 0 }`.
- **Tried:** the × stays on the line and the strip scrolls. The count in "Values 6" is then clipped, with no sign but the clip. With finding 1's width the fault does not occur in the studio.
- **Could harm:** `dev/shell.html` is unchanged to the pixel at 1280 and 390.

### 9. An orphan rule is a speck (slows somebody)

- **Task:** see which rule is broken, and change it.
- **Evidence:** "Orphan" is a bare triangle about 7 px wide after `.envelope .name`, quieter than the neutral tag "BY NAME" beside the rule above. Nothing on the screen says what it means.
- **Whose:** the page's own markup, `dev/studio.html:138`.
- **Change:** write the word beside an empty mark, as the status's own note advises.
- **Tried:** "▲ Orphan" reads at once.
- **Could harm:** nothing else reads this line.

### 10. The list of ways is the one thing that stops short of the pane's edge (taste)

- **Task:** scan down the inspector.
- **Evidence:** cards, notice and reset buttons end at x 1333; "Extend with" ends at 1294. With the pane wide it stays 256 px while the fields stretch. `editor-measure` boxes.
- **Whose:** `src/components/field.css:66-68` (`justify-items: start`), as used by this page.
- **Change:** in the page, `#rules > label > select { inline-size: stretch }`.
- **Tried:** one right edge.
- **Could harm:** in the kit it would stretch every list across a wide form, so keep it to the page. Firefox has no `stretch`.

## Good, and must not be lost

- The chosen paragraph stays findable while the inspector has focus: tint and bar in both schemes, and neither shouts.
- Tree focused, the full accent leaves no doubt; arrowing on shows a ring on one row and a fill on another, and they are not confused.
- Quiet text passes where it really sits. The worst was 4.67 to 1, the tag on a hovered tree row in light; the tag and class on the tinted row 4.79; dark is never under 5.34.
- Pane heads share a baseline; panes, cards, notice and pane text share a left edge.
- The conflict reads at once, both answers work from the keyboard, "Yours" follows what is typed, and the field takes the chosen value.
- The log's times line up, and a long path breaks without widening the pane.
- The tree as a phone sheet is the best view of the tree on the page.

## Seen and left

- At 390 the two docks keep 132 px of 390 and the title and path are cut. `src/components/shell.md` already records docks at phone width as not built.
- The page in the middle shows no mark of the chosen paragraph. That is the app's document, not the kit's.
- In dark, the unchosen radios of the conflict are Chromium's grey discs and look a little disabled.
- Tag, name and class in a tree row sit on three baselines, half a pixel apart. Not visible enough to matter.

## Not checked

- Firefox, WebKit, Safari, forced colours, a screen reader, touch, 200% zoom, a larger reader's font.
- Dragging a splitter with the pointer: only Home and End.
- The themed look, and the Values tab (empty).
- The sticky head's effect on keyboard focus.
- 1280 in dark, and most steps at 390.
