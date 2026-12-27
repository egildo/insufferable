# Handed over: places

What the Opus lead of this family left on 27 December, when Sonnet agents took over. Taken from the log of the run, not written from memory.

## What was received

- **The plan**, [`places.md`](../../elements/places.md), by an Opus lead, finished at 13:17, after correcting it from the trials.
- **Scouts** (Sonnet) reported on breadcrumb, disclosure, pagination, tabs, tabs-panels.
- **Trial 1** (Sonnet): finished, [note](./places-tried-1.md).
- **Trial 2** (Sonnet): finished, [note](./places-tried-2.md).

The lead's own summary:

> The plans in /Volumes/dev/Codeberg/insufferable/specs/006-next-key/elements/places.md are corrected after the two trials. I reproduced the scouts' findings that bear on the plans, and all of them stood.
> 
> **What changed**
> - **Breadcrumb:** the plan no longer says the press is harmless. With `?scale=2`, `#method` or a trailing slash, the last link still adds a step for Back and loses the query. The document now offers the `span` where that matters. The new text no longer contains `href="#"`, so the exit search passes.
> - **Pagination, made smaller:** the `active` token group is gone. `hover` already covers a press with the pointer. Only Space held on the current page, in Chromium and WebKit, still shows the pale ground.
> - **Pagination, exit:** the forced-colours check is split, so pagination can be judged alone. I saw all its lines hold on a copy with nothing else built.
> - **A link into a fold:** the document now says to put the `id` on the first thing after the summary, or near it.
> - **On paper:** the kit needs one rule instead of two, and the room below now sits on the content. An app keeps a fold shut with one line, and that fold is as tall on paper as on the screen.
> - **Tabs:** `notOurs` and the forced-colours ring rule now have owners, in shared-keys.patch and shared-last.patch, which appeared while I worked. With both under these plans, the kit compiles, its tests pass and the family's probe holds.
> 
> **How it was checked:** on fresh copies made from `cda1976` and since removed. The probe was read in Playwright's Chromium 153, Firefox 155 and WebKit 26.6, with forced colours emulated in the first two only.
> 
> **Files changed besides places.md**
> - /Volumes/dev/Codeberg/insufferable/specs/006-next-key/notes/elements/places-ready.patch and places-paper.patch. places-reach.patch was regenerated with the same content.
> - /Volumes/dev/Codeberg/insufferable/specs/006-next-key/probes/element-places-lead.mjs. `PAPER=1` now adds the paper plan to `BUILT=1`.
> - /Volumes/dev/Codeberg/insufferable/specs/006-next-key/sketches/pagination.html and disclosure.html.
> 
> **Not tried:** installed browsers, a real Windows contrast theme, a screen reader, typing with an input method, and a browser without `::details-content`. The scouts' own notes and probes still describe the earlier drafts.

| Element | Disposition | The change, or the reason | Waits on |
| --- | --- | --- | --- |
| breadcrumb | change | In the document and dev page only: the last link carries its own address, a span is offered where a reload would lose something, and the document says the trail draws only aria-current="page". | nothing |
| pagination | change | Add two token groups, ins.pagination.item.current.hover and .disabled (the earlier .active is dropped); set inline-size: auto on the item; underline the current page in forced colours; the unreachable link loses its href and takes role="link". | One FigCraft library sync after all token plans, not one per plan |
| disclosure: a link into it | change | details :target { scroll-margin-block-start: 8rem }, and the facts in the document, including where the id goes and the lines that open a fold when the form is refused. | nothing |
| disclosure: on paper | waiting | One print rule on details:not([open])::details-content makes the content visible and gives it the room below that an open fold has. An app keeps a fold as it stands with .answers:not([open])::details-content { display: none } in print. | Author's ruling: does a closed fold open on paper? (recommended: yes); disclosure: a link into it (places-ready.patch), which its patch goes on top of |
| tabs: keys, forms and names | change | Five edits in tabs.ts (notOurs guard, type="button", a free id, hidden passed over and observed), one forced-colours block in tabs.css, and the document corrected. | elements/shared-keys.patch first: it holds notOurs, without which tabs.ts does not compile; elements/shared-last.patch before or with the sheet: without the ring's rule the strip's mark cannot be seen; elements/shared-names.patch afterwards: its freeId replaces the tabs' own lines |
| tabs: one that is unavailable | waiting | disabled is passed over; aria-disabled takes the focus and refuses. The arrow does not click it, so the app hears no choice nobody made. | Author's ruling: can the arrows reach an item that is not available? (recommended: yes, with aria-disabled); Built together with the menu's and the toolbar's plans; tabs: keys, forms and names; Two neighbouring lines of tabs.md collide with elements/shared-names.patch: whoever comes later mends them by hand |
| tabs: which panel shows | keep | No code. The document says what the app does about old, late and replaced panels, its own display, and hidden written by hand; these sentences are in places-ready.patch. | nothing |

Left for the author:

- Does a closed fold open on paper? Recommended: yes, in the kit, with a one-line exception for a quiz's answers. It costs paper when a closed fold is long: one page became fourteen in the test. Say no if practical-pig and tabularius are printed more often than documents are.
- Can the arrows reach a tab that is not available? Recommended: disabled is passed over, aria-disabled is reached and refuses. The answer must be the same for the menu and the toolbar. It costs one more press for whoever is passing by.
- No ruling on system colours is needed for the page number, the strip tab or the pill: a line under the chosen one names none. A look at a real Windows contrast theme is still owed.

Handed to other families:

- Shared family, elements/shared-last.patch: it adds src/last.css and a test for it, but the lines of src/index.css that declare and import the layer are in elements/shared-manual.patch. Applied without them, the patch's own test fails (observed). Those lines belong in shared-last.patch.
- Shared family, elements/shared-keys.patch: it holds notOurs with a test, and works under the tabs as planned. The menu, toolbar, tree and splitter patches import the same name.
- Shared family, elements/shared-names.patch: its tabs part applies on top of places-ready.patch. It collides with places-reach.patch on two neighbouring lines of tabs.md, in either order. The tabs.ts parts go together.
- elements/shared.md did not exist when I finished. places.md now links the shared patches instead; elements/news.md still links the missing file.
- dev/index.html is changed by nine other patches: marks, news, news-toast, overlays-dialog, records-chips, shared-standard, values and waiting change it, and so does places-ready. The order of work should expect collisions there; I did not try them together.
- Forced colours: the ring's rule must land before or with the strip tab's mark. Tried together in Chromium and Firefox, only the selected tab has a line and no tab at rest has a box. The underline on the pill and the page number does not depend on it.
- Forced colours: nothing marks an unavailable pagination link there. It is the same question of shape that the answers' plan puts to the author.
- Toolbar and menu: tabs now pass over hidden as well as disabled, as the toolbar's one rule does. The definition of what can be reached should be the same in all three.
- Actions family: the link's rule for aria-current must keep its :where(). In that form it leaves the breadcrumb's page step unchanged; it repaints a trail link marked true, which is harmless.
- FigCraft library: a dry run on the unchanged kit already lists 7 breaking variable changes, and the pagination tokens add 2. Sync once, after every token plan.
- Firefox 155 does not apply ::details-content inside an @scope, although it reports the value as applied. Sketches and probes that wrap proposals in @scope can mislead there.
- The map says hidden is never written by hand on a panel. Tabularius does it rightly, because a script fills those panels. The line in map/elements.md should be narrowed.
- dev/demo.html and the example app use tabs for Recipes, Pantry and Notes, which are places. I left them alone; whoever owns the demo and the starter should decide.
- Tabularius marks the present step of its cascade aria-current="true", which nothing draws. Its own sheet needs a line or two; that belongs to its own session.
- CHANGELOG.md wants a line under Unreleased for pagination, disclosure and tabs. It is not in the patches.
- The untracked folder undefined/, full of button screenshots from 27 December, still stands at the root of the repository. I did not make it or remove it.

## What was done with it

Nothing more: the Opus lead had corrected it from the trials.

## The last sweep, 27 December 2026

- The fear that the tabs might wake themselves for ever was right. With a panel inside the strip the page froze in the three engines. In `places-ready.patch` the element now writes a panel's `hidden` only when it changes. Seen with [`sweep-tabs.mjs`](../../probes/sweep-tabs.mjs); the family's own probe holds on the kit with every patch in.
