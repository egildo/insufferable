# Wave 6: handover

## 6.1 Tabs, menu and toolbar reach `aria-disabled`

**Received.** The kit at `4050337`, `places-reach.patch` and `overlays-reach.patch`, both laid in the tree and not committed.

**Done.** Both patches. Then by hand:

- Comments: the headers of `menu.ts`, `tabs.ts` and `toolbar.ts` wrapped; `keys.ts` and one test name in `keys.test.ts` now speak of where the walk stops, not of what can be chosen.
- The documents: `tabs.md` and `toolbar.md` say how an unavailable button says why; `toolbar.md` says which buttons have their click cancelled and which still send their command. `dev/tabs.html` and `dev/toolbar.html` say both cases.
- The recipe *What else?*, both files: the capture listener is gone, the document's click listener asks `event.defaultPrevented`, and the stale sentences are rewritten. In the specimen the page's script is now a module. As a classic script it ran before `menu.js`, and could act on an item that no menu had yet refused.
- Probes: `recipe-what-else-lead.mjs` and `recipe-what-else-trial.mjs` state the new answers; in `element-places-lead.mjs` `BUILT` implies `REACH`; one stale comment in `element-overlays-lead.mjs`.
- `src/components/table.ts` and `table.md`: a column's title with `aria-disabled` no longer sorts; a check for it is in `element-records-table.mjs`.
- `CHANGELOG.md`, the status lines, and this note.

**Checked.** From the root of the kit.

- `pnpm build && pnpm typecheck && pnpm test`: pass, 117 tests.
- The commands of waves 7 and 8, replayed on a copy of the commit: four commands, one refused in part, `shared-standard.patch`, with the two hunks that `tasks.md` names.
- On the finished tree, after the choice below: the twelve probes of what this wave touches and of its neighbours, in the three engines. 1,479 checks hold. With waves 7 and 8 laid over: 118 tests, and the 131 checks of `before-phase-3.mjs` and `theme-pairs.mjs`.
- One of those checks failed in two runs of five, and held in the others: in WebKit, the focus after a plain pagination button takes `disabled` under the press. The page in that check has no element of the kit.
- A script of this run, not kept: a tooltip named by `interestfor` shows on keyboard focus on an `aria-disabled` tab, toolbar button and menu item, in the three engines.
- A script of this run, not kept: in the specimen, P on an `aria-disabled` item does nothing, from the button and in the menu, in the three engines.
- `recipe-what-else-lead.mjs`: the refusal holds. Two faults are left, both there before this wave: it stops where it looks for a line the page lost, and it expects a long reason to run out of the window.
- `recipe-what-else-after.mjs`, `break`, `break-2` and `button-in-a-row`: the same output before and after, but for timings and stack lines. `break` passes; the others failed before.
- `recipe-what-else-trial.mjs` stops at its first check, before and after. A copy with that check taken out, run up to the Delete section: the unavailable items hold in the three engines.

**Guessed.** That `toolbar.md` and `tabs.md` should name the hint as an extra and not as the way to say why, since `tooltip.md` says that a reason goes where everyone reads it.

**Repaired,** after four readers tried to break it.

- An unavailable tab that opens a dialog or sends a form has its click cancelled, as a toolbar button has. The plan had only the toolbar button in mind, and the arrows now lead to such a tab.
- From an unavailable toolbar button only a command that starts with `--` goes out, to any target. `hide-popover` aimed at the toolbar, and a toggle that sends a form, got through.
- A menu's opening button that is unavailable opens nothing, by any way. The plan stopped only Down and Up, so Enter still opened the menu, and Down scrolled the page.
- The changelog, `tabs.md`, `toolbar.md`, `menu.md` and `manual.md` say which click is cancelled and which is not. Two specimens no longer close a pane for a button that refuses.
- The new cases are in `element-overlays-lead.mjs` (`reach`) and `element-places-lead.mjs`. They fail on the wave as first built, but for the controls, Tab from an unavailable tab, the app's command from a toolbar or a tab to another target, and the menu's own button by Up, or by Down in WebKit: those held already, and are there to go on holding.

**Chosen, 30 December 2026.**

Asked: Does the app's own command, one that starts with `--`, still go out from an unavailable menu item, or from a toolbar button or a tab that points elsewhere? As ruled on 27 December and first built, it did not.

Answered: yes. It goes out, to any target, and the app refuses it by `event.source`. Whatever could not know better is still stopped, by cancelling the click: a dialog, a menu, a popover, a form, a button with only a click listener. The kit's own defaults refuse an unavailable sender, the table's sort now among them. The first of the fifteen rulings and the table in `elements/overlays.md` carry a dated line.

Why: the app knows why a thing is unavailable and the kit does not. Tabs, menu and toolbar follow one rule. giufa answers a withheld command where it hears the command, so it needs no change.

The price: an app that forgets to ask runs what it shows as unavailable, as it does at 0.5.5.

Tried after the choice, in the three engines, by a reader who had not built it: 32 kinds of unavailable button, in a menu, a toolbar and a tab strip, by Enter, Space and a click. None opened, closed or sent what it should not, and the app's command was heard once. On a copy of giufa built with this kit, "Move left" in the first lane's menu says "It is the first lane already", the lane stays, and the menu stays open. A second reader compared the changed documents with the code; four sentences were mended.

**Left.**

- The stale probes of *What else?*, for wave 8 with the other stale recipes, all so before this wave: `lead`, `trial` and `after` look for lines the page no longer has, `grid-down` expects Down to open a menu in a grid, `break-2` and `lead` expect a long reason to run out of the window, or not to, and `button-in-a-row` fails fifteen lines.
- `element-table-grid-choices.mjs` stops before its second part, where a patch of the study no longer finds its place, now that the table is built. That part still expects a column's title with `aria-disabled` to sort; the answer is now `none`.
- Without `menu.js`, the recipe's app script acts on an `aria-disabled` item. The listener that covered this is gone.
- `decisions.md` still says of the fifteen rulings that they are not built.
- A menu opens on its first item even when that one is unavailable, as ruled. Enter on the button then opens the menu, and a second Enter is refused.
- Not tried: a screen reader, forced colours, an installed browser.
