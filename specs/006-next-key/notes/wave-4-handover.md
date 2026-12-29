# Wave 4, the handover

Seven tasks, built by three Sonnet agents in three copies, joined, attacked by four more, sifted by one, held by one, checked again by one and read a last time by two, on 28 and 29 December 2026. Each builder has its own: [`hidden`, the ring, the calendar](./wave-4-ring-handover.md); [menu, popover, dialog, drawer](./wave-4-overlays-handover.md); [callout, status, toast, log, empty, breadcrumb, pagination, disclosure](./wave-4-news-handover.md). This one is the join, and what the wave teaches.

## The join

**Laid by the integrator.** The pieces of each patch that touch the manual, `specs.md`, the demo and the other dev pages; thirteen entries in `CHANGELOG.md`; the sentence on the calendar in principle 4 of `specs.md`, as the ruling on the date field asks; and the words the wave made stale: the manual's layers, the button's busy words, five recipes, two token descriptions, a datasheet. The menu's own `[hidden]` rule went, since the fourth layer does its work.

**Two later patches had moved.** `shared-paper.patch` quotes a sentence of `manual.md` that the join changed, and `shared-names.patch` one of `menu.md`. They carry the new ones.

## What the checkers found

Thirteen findings, ten faults once the doubles are taken out. Three touched code; the rest were words. One was not taken up.

- **A log that forgets its oldest lines stopped following its end.** The browser keeps the reader's line in place when something above it goes, and the script read that as the reader going up. The script in `log.md` now turns that off while it follows, and gives it back to whoever has gone up.
- **A menu inside another popover lost the focus to the page,** after an item, Escape or `hidePopover()`, also in a narrow shell's pane. It was so before, but the wave had just written that the focus is back on the button. The menu now gives it back itself. In a shadow root, a menu opened by script from a field outside it gives the focus back to the field again.
- **In forced colours the kit took away a ring that was not its own.** The rule that clears the outlines at rest matched everything, a component of the app's with a ring on its `:host` among the rest. It names the controls now. A focused link in a `summary` no longer rings the `summary` too.
- **Words.** `menu.md` on Tab with Control or Alt and on what the app must place itself; `breadcrumb.md` on a step that is not a page; `specs.md` on the calendar without script; the changelog on the drawer, whose header scrolls in a low window as the dialog's does.

## What the repairs broke

The repairs were attacked in their turn, twice, and the menu's had five faults of their own. All are mended, and `element-overlays-lead.mjs` goes red without each line that mends them:

- **The focus came back after the app had moved it,** when the app moved it in `beforetoggle`. Moving it closes the menu a second time, from inside the first closing, and the menu gave the focus back there. Focus that lands outside now says where it goes.
- **Closed and opened again at once** by `togglePopover()`, inside a popover, the menu took its own item for the place to return to.
- **Shadow roots, three ways.** A menu opened by script from a field outside its root gave the focus to nothing in Chromium; one opened by a click inside a focusable `main` gave it to the `main` in WebKit; one whose button is slotted beside a field took the focus from the field. `activeElement` names only the host, and `contains` stops at the root. The menu now asks what truly has the focus and whether that stands around the button as drawn.

An older fault went with them: after an Up that the app refused, a click opened the menu on its last item.

The last reading held some 270 changed sentences against the kit, and nine were mended: `menu.md` on where a popover the item opens will stand, on the name the app gave, and on emptying the menu as it closes, which belongs in `toggle` now that the item acts after; `dialog.md` on the `close` command, which does give the button's value; `calendar.md` on the Tab stop; and four recipes that told of faults now gone.

## Left as it is

- **An unavailable page link is not grey in forced colours.** The [decisions](../decisions.md) keep `GrayText` for the button alone.
- **What a menu's item opens stands away from the button,** when it is a popover or a second menu: the item it would stand by is gone. `menu.md` says how the app places it.
- **A dialog opened from a menu that is in a popover,** when the dialog is outside it, has nowhere to give the focus back: it closes the popover, and the button with it. `menu.md` says so.
- **The tabs** wait for wave 5: the selected one in forced colours, a tab in a form, a chord, a hidden tab. The lines on them fail in `element-places-lead.mjs`, and hold once wave 5 is laid.
- **A focused tree row that is selected** looks there like one that is not, as before.
- **`dev/popover.html`** is 21 px too wide at 320 px, by its table of states, and was before.
- **The older scouts' probes** of these elements describe the kit before the wave, and fail on it; the [handover on the news](./wave-4-news-handover.md) names the recipes' lines. `recipe-all-or-one-part-specimen.mjs` finds its page 8 px too wide at 320 px, and did before the wave.

**The new Arabic wants a reader before a release:** the dialog's page, `dev/dialog.html`.

**Checked on the joined kit.** Build (197.3 KB), types, 117 tests. Waves 5 to 8 laid over it with the commands of `tasks.md`: fourteen of fifteen go in, the last is refused in part as its task says, and that kit builds and passes 118 tests, `before-phase-3.mjs` and `theme-pairs.mjs`. Every lead probe of the waves built so far, in three engines, some 1,300 lines: what fails is the tabs, and `element-tag.mjs`, which describes the kit before the wave. The menu in ten places, by five ways in and 23 ways out: over a hundred cases in each engine lost the focus before and keep it now; what changed for the worse is what the wave chose, Down in a dock and, in WebKit, Tab after a click. The three apps, practical-pig, giufà and the BelType studio, build with it.

**Not tried.** A screen reader, installed browsers, a phone, a real contrast theme, real printing but for Chromium's PDF, the apps with their own scripts and data.

## What the wave teaches

- **A rule for everything reaches what is not ours.** `:not(...)` with no name before it matched every element of every app. Name what is meant, and let a test hold the list.
- **The browser moves things too.** The log's script took every movement for the reader's. Ask who else can move what is watched.
- **A sentence that says "always" is a finding waiting.** "By then the focus is back on the button" was new, and it was false in a popover. The code had been so for months; the sentence made it a promise.
- **A repair is new code, so attack it too.** The menu's focus was mended three times, and the first two broke a case beside it. What settled it was to stop adding exceptions and write the question itself, and a table of every place, every way in and every way out, run on the kit before and after.
- **A listener's order is part of the case.** The check for the moved focus passed with the fault in place until its listener was added after the element's own.
- **An agent's shell goes back to where it began.** One wrote a file of its own in the real repository. It was found by `git status` and moved out. Begin every command that writes with the copy's folder.
