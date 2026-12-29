# Wave 4, overlays: 4.2 and 4.4

Built in a clone at `d68c6de`. Engines: Playwright's Chromium 153.0.8010.12, Firefox 155.0, WebKit 26.6. No screen reader, finger or installed browser. At the end `pnpm build`, `pnpm typecheck` and `pnpm test` pass, 115 tests.

## 4.2 Menu and popover

**Received.** `overlays-menu.patch` and `overlays-popover.patch`.

**Done.** Both applied as they are, the popover's with `-C1` and without `manual.md`. No edit by hand.

**Checked.**

- `element-overlays-lead.mjs --built menu popover dialog drawer`: 102 hold, none fails. On a built copy of `d68c6de`: 82 fail.
- `tried-overlays.mjs` does not build its own copy any more: a hunk of the toolbar's patch is refused on `toolbar.md`. A copy of it, pointed at the kit and at the built `d68c6de`, holds for the popover's words and the menu's two focus cases; each fails or splits words with its repair undone. Its undoing of the `aria-disabled` opener and of the toolbar's capture listener belongs to 6.1, and stops the run there.
- `element-menu.mjs` stops: `menu.js` no longer holds the `setTimeout` it alters. It describes the kit before.
- `recipe-what-else-lead.mjs`: its controls "without closing first" and "without focusing the source" now fail, as they must, since the menu does both itself.
- A script of its own, not kept, ran menus in a toolbar, a vertical toolbar, a narrow shell's dock and pane, a tree row and a grid cell, on the build and on `d68c6de`. An app still hears one `click` and one `command` for a press, in that order. What changed: the item's own listener finds the menu shut; the menu's `toggle` to closed now comes before the `toggle` of what the item opens; a popover, a second menu and a pane opened by an item now stay open; in a grid and a vertical toolbar Down moves on and opens nothing; in a grid, an item that removes or hides the button, or disables it, leaves the focus on a cell and not on the page.

**Guessed.** Nothing.

**Left.**

- A menu inside another popover (a panel, or a pane of a narrow shell) does not give the focus back: after an item or Escape it is on the page, and after a dialog too. So on `d68c6de`. The platform remembers the place only for the first popover of a stack. `menu.md` says the focus is back on the button.
- A second menu or a popover opened by an item is anchored to an item that is gone: Chromium drew the second menu at the window's top, Firefox at the bottom left, WebKit at the left edge. Submenus are not built.
- `Tab` is read before `notOurs`, so Tab with Control or Alt also closes the menu, though `menu.md` says such keys are left alone (read, not tried).
- `manual.md`, at the join.

**Repaired, after the join.** The first point above: the menu remembers what had the focus as it opened and gives it back when the platform does not. The second is told in `menu.md`, with the way round it, and the third is now true there. One more: in a shadow root, a menu opened by script from a field outside it gave the focus to its button; it gives it to the field again. What these repairs broke in their turn, and how it was settled, is in [the wave's handover](./wave-4-handover.md).

## 4.4 Dialog, then drawer

**Received.** `overlays-dialog.patch` and `overlays-drawer.patch`.

**Done.** Applied without `dev/button.html`, `dev/demo.html`, `dev/index.html`, `examples/app/index.html` and `manual.md`. By hand, in `dialog.md`: "The title is a heading, `h1` to `h4`, of whatever level the page needs."

**Checked.**

- The same proof as above, parts `dialog` and `drawer`.
- `element-dialog.mjs sizes input`: its "shipped hides paragraphs at 320x256" fails in three engines, as it must: it describes the sheet before.
- `pnpm figcraft --dry-run`: `figcraft/insufferable.figcraft` unchanged, by checksum; it writes only the ignored `figcraft/out/`. Dialog: 12 would update, none on `d68c6de`. Checkbox, Switch, ListboxOption and TreeRow would delete members on `d68c6de` too.

**Guessed.** `h1` to `h4`, since the sheet styles those four in a dialog's header.

**Left.** `manual.md` and the four pages, at the join. The Arabic in `dev/dialog.html` wants a reader: its keep button says «الإبقاء عليها», a feminine pronoun, where the notebook, دفتر, is masculine (read). A screen reader.
