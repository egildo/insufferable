# Handed over: overlays

What the Opus lead of this family left on 27 December, when Sonnet agents took over. Taken from the log of the run, not written from memory.

## What was received

- **The plan**, [`overlays.md`](../../elements/overlays.md), by an Opus lead, finished at 12:26.
- **Scouts** (Sonnet) reported on dialog, dialog-leaving, drawer, menu, menu-unavailable, popover, toolbar, tooltip.
- **Patches:** [`overlays-dialog.patch`](../../elements/overlays-dialog.patch), [`overlays-drawer.patch`](../../elements/overlays-drawer.patch), [`overlays-menu.patch`](../../elements/overlays-menu.patch), [`overlays-popover.patch`](../../elements/overlays-popover.patch), [`overlays-reach.patch`](../../elements/overlays-reach.patch), [`overlays-toolbar.patch`](../../elements/overlays-toolbar.patch), [`overlays-tooltip.patch`](../../elements/overlays-tooltip.patch).
- **Trial 1** (Sonnet): finished, [note](./overlays-tried-1.md).
- **Trial 2** (Sonnet): finished, [note](./overlays-tried-2.md).
- **A correction begun:** an Opus lead was correcting the plan from the trials, and was stopped at 13:28. The plan and its patches may already hold part of that, and may disagree with each other or with the table below.

The lead's own summary:

> The plan for toolbar, menu, popover, dialog, drawer and tooltip is written, in /Volumes/dev/Codeberg/insufferable/specs/006-next-key/elements/overlays.md. Five elements change, the drawer keeps its code apart from one line, and one part (what is unavailable) waits on the author.
> 
> Every edit is written out as a patch against cda1976. Each ready patch applies alone. Applied together with the ready patches of the other families, except the tabs' (which I did not include), the kit builds and passes its 108 tests.
> 
> One probe, element-overlays-lead.mjs, states the answer before and after for each case. In its final run all 341 expectations held in Playwright's Chromium 153, Firefox 155 and WebKit 26.6. Run against today's dist, it fails in every engine on the named faults, while its controls hold.
> 
> Two misses came up on the way. A press just beside a menu separator still dropped the focus, which was a real gap and is repaired. Nine items at 320 by 256 failed once in Firefox because the probe focused an item too early; with the wait added, five repeats out of five held.
> 
> Not checked: a screen reader, a real finger, an installed browser, and dragging a visible scrollbar in Chromium and Firefox.
> 
> Besides overlays.md and four sketches (menu, popover, dialog with the drawer, tooltip), I created files the prompt did not name: seven patches, elements/overlays-*.patch, and the probe. The kit's own sources and dist/ are untouched, and nothing is committed.

| Element | Disposition | The change, or the reason | Waits on |
| --- | --- | --- | --- |
| toolbar | change | The Tab stop stays on any button that is neither disabled nor hidden; hidden is watched; type="button" is written; a focus move writes only the tabindex; chords and keys already used are left alone. | notOurs in src/keys.ts, from the shared family; best built together with the shell's repair in elements/panes.md |
| menu | change | The menu closes in the capture phase before its item acts, gives the focus to what opened it and takes its name from that button, ignores presses that are not on an enabled item, and stays inside the window by wrapping and scrolling. | notOurs in src/keys.ts, from the shared family; same worker as the popover, since they share the placement rule |
| popover | change | Its width follows its content, capped by the window's width and height, with two more positions to try. The document gains role="group", type="button", and what Tab does. | same worker as the menu |
| dialog | change | Below 30rem of height the title and the actions scroll with the rest, and a long word in the title breaks. The example's fields go inside the form so that Enter saves. The question about discarding a draft becomes one about a real loss. | pnpm figcraft afterwards, since the drawing's words change; an Arabic reader for the new Arabic question |
| drawer | keep | One scroll-padding rule that goes with the dialog's repair. The documents say it is for looking and then leaving, and that it slides out only in Chromium. The page's Reset now resets. | the dialog's patch first |
| tooltip | change | It is a hint popover everywhere, the pointer may rest on it, focus shows it only under :focus-visible, and it has a border in forced colours. The examples say more than the control's name. | nothing |
| menu and toolbar, what is unavailable | waiting | The arrows reach aria-disabled and pass over disabled and hidden. The menu stops the item's command, stays open, and lets the app hear the cancelled click. The reason takes the second grey, from a new token. | the author's ruling on whether the arrows reach what is unavailable; the toolbar's and the menu's ready patches; to be built with the tabs' notes/elements/places-reach.patch |

Left for the author:

- Can the arrows reach a command that is not available? Recommended: yes. disabled is passed over; aria-disabled is reached, says why, and refuses. Tabs, toolbar and menu should change together.
- If yes, who refuses? Recommended, in one sentence for the whole kit: the element refuses, and the press is still heard. Tabs and toolbar keep sending their command, as the October ruling says. The menu stops its item's command, because that goes to something that does not know the item is unavailable, and the app hears the click already cancelled.
- The question “Discard the draft?” is replaced everywhere by “Delete the Quince notebook?”, because closing a dialog loses nothing. The new Arabic wording needs an Arabic reader.
- Should a menu's button say aria-haspopup? Left open until someone has heard it in a screen reader, VoiceOver for instance.
- How an unavailable item looks in forced colours waits on the ruling about naming system colours, already raised in actions.md.

Handed to other families:

- notOurs must be in src/keys.ts before the toolbar's and the menu's patches, which do not compile without it. Its text is in elements/places.md.
- Tabs, notes/elements/places-ready.patch: it adds hidden to what the element watches, while tabs.ts line 107 still sets panel.hidden at every pass. If a panel ever stands inside the strip, this may wake the observer for ever (reasoned, not tried). The toolbar's cure is toggleAttribute('hidden', …), which writes only when the value differs.
- The hunk of elements/news.patch in guide.md did not apply after answers.patch and marks.patch. None of the overlays patches touches guide.md. The order of those three needs settling, or that hunk redone.
- manual.md, dev/index.html, dev/demo.html and examples/app/index.html are in several families' patches. They applied together, but should be integrated one at a time.
- Forced colours: the planned shared rule removes clear outlines, so the tooltip's edge is a border.
- The recipe what-else.md: after the menu's repair its own lines for the focus and the closing are unnecessary. After the ruling on unavailable items its stopPropagation should go, since it keeps the press from the app.
- The menu and the tabs each write their own small search for a free id. One shared helper would serve both, if the shared family wants it.
- practical-pig, app/pick.html: the hint on Undo sits on a disabled button, where neither the keyboard nor Chromium's pointer finds it. aria-disabled would show it, and the app would then refuse the press itself. That is the app's change, not the kit's.

## What was done with it

Both trials were finished and the plan did not yet hold what they found. Repaired in the patches and the plan on 27 December; the repairs, and what neither trial had run, are proved in [`tried-overlays.mjs`](../../probes/tried-overlays.mjs) (all hold in the three engines). The family's probe was run again on the amended patches: its 341 expectations hold. The patches apply together, the kit compiles and its 108 tests pass.

| Element | What happened |
| --- | --- |
| toolbar | Corrected in the reach patch: an unavailable button that points at a dialog, a popover or a menu opened it from the keyboard; its click is now cancelled. The toolbar's own patch is kept as received; two limits added to the plan (an app's own command with no type; a panel inside the toolbar that the app hides). |
| menu | Corrected: the focus moves to the opening button only when it is nowhere or around it, so an app opening from a field keeps the caret, refused or not. The document says buttons only. |
| popover | Corrected: `overflow-wrap: anywhere` split words in tables; now `break-word` with `grid-template-columns: minmax(0, 1fr)`. |
| dialog | Kept as received. Left open: just above 30rem (480 to 568 px high) a long title still covers fields, as today; written into the plan as the remaining risk. |
| drawer | Corrected, downgraded: the line in `drawer.css` changed nothing that could be seen and is gone from the patch. Reset on its page tried. |
| tooltip | Kept as received. The sentence about an unknown `popover` value is now observed. |
| menu and toolbar, what is unavailable | Corrected as above, and the menu's opening key now ignores an unavailable button. Still waits on the author. |

## The last sweep, 27 December 2026

- The paragraph on what was tried for the drawer stood under the tooltip. It is back under the drawer.
- The lead probe expected a menu's first opener to be `m-opener`. With the shared names built it is `m-opener-1`, so the probe takes either.
- The menu closes before its item acts: this is now among the choices the author is shown.
