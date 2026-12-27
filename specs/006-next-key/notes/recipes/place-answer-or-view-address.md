# A view with an address

## The answer

An address gives tabs a memory: reload, a copied link and a paste all work. It does not make them links: a modified click opens no tab, the server cannot send the right panel first, and the title stays unless the app writes it. `location.hash` adds Back as a step through panels, `replaceState` does not.

## What I saw

**observed** in Chromium 153.0.8010.12, Firefox 155.0 and WebKit 26.6 under Playwright: [address probe](../../probes/recipe-place-answer-or-view-address.mjs). Alike in all three unless said.

| Moment | Tabs, no address | Tabs, `location.hash` | Tabs, `replaceState` | Links, real loads |
| --- | --- | --- | --- | --- |
| Two choices: history steps | 0 | 2 | 0 | 2 |
| One Back | leaves the page | previous panel; tab, panel, address agree | leaves the page | previous page |
| Keyboard after that Back | — | stays on History, now unselected (`tabindex -1`) | — | `body` |
| Leave by a link, Back; reload; copied address | Overview | Ledger | Ledger | Ledger |
| Another address pasted in the same tab | ignored | follows | follows with `hashchange`; practical-pig's shape ignores it | follows |
| Address naming no panel | Overview | Overview, bad address stays | the same | Overview, bad address stays |
| Title | unchanged | unchanged | unchanged | the server's |
| Modified click | selects here, no tab | the same | the same | new tab |
| Middle click (Chromium) | nothing | nothing | nothing | new tab |
| Text typed in Overview, away and back | kept | kept | kept | lost by the link; returns by Back |
| Script off, Ledger's address | all three panels, no tab marked | the same | the same | Ledger alone |
| Module 2 s late | all three, then Overview | all three, then Ledger: what was being read goes | the same | Ledger from the start |

- After Back under `location.hash`, Tab goes into the Ledger panel and Shift+Tab to the Ledger tab. Left only moves focus to the tab already selected.
- With focus in the Ledger's field, Back to Overview drops focus to `body`.
- **The failing case.** The app answers after 300 ms; Right, Right. Without `preventDefault` the tab and address disagree: History over no hash for about 200 ms. With it they never disagree for a painted stretch, but the keyboard is on History while Ledger is still selected.

**The apps.** **read** tabularius cancels `--select` and writes `location.hash` ([app.js](/Volumes/dev/Codeberg/tabularius/src/inspect/app.js), `navigate`); its title names the path, not the panel. practical-pig writes with `replaceState`, 250 ms late, and I found no `hashchange` or `popstate` listener in its `app/` ([pick.html](/Volumes/dev/Codeberg/practical-pig/app/pick.html), `saveHash`).

## List or Grid

**observed** [list-or-grid probe](../../probes/recipe-place-answer-or-view-list-or-grid.mjs), same three engines, inside a `form`.

| | Tabs, two panels (`type="button"` written) | `fieldset class="segmented"`, one list |
| --- | --- | --- |
| Tree | tablist, two tabs, one tabpanel | group "View", two radios, then the list |
| Keys | Left and Right; Up and Down ignored; Tab enters the panel | all arrows; Tab to the first jar |
| Tick a jar, switch | gone from sight: a second copy | still ticked |
| Form sends | the jars from both copies, hidden one included; no view | `view=grid` and the jars |
| Reset | view stays Grid | back to List |
| Reload | List | Firefox keeps Grid; others List |
| Leave, Back | List | Grid |
| Script off | both lists show, tabs dead | works |

The fact that separates them: tabs need two passages, the segmented control draws one passage two ways. What the person ticked or typed stays in that copy.

## What surprised me

- **Tabs inside a form do not work as [tabs.md](../../../../src/components/tabs.md) writes them.** Script on: pressing a tab selects nothing and sends no command. Script off or late: the tab submits the form. `type="button"` on each tab cures both. **observed** in all three; **read** HTML's [button activation](https://html.spec.whatwg.org/multipage/form-elements.html#the-button-element) returns early for a button that has a form and no `type`. The element adds `commandfor`, so this is the kit's to repair or document. Arrows move focus and select nothing.
- After Back the tab, panel and address agree, but the keyboard is left on another tab.

## The price

- No address: the reader loses the place on reload; nothing to write.
- `location.hash`: the app writes about five lines; the reader pays one Back per panel tried.
- `replaceState`: the same lines; Back skips the panels; a pasted address needs a listener the app can forget.
- Links: the server renders each panel; the reader loses typed text and keyboard place on each load.

## What I could not settle

- Back, reload and middle click in installed browsers, and with a back-forward cache. Try by hand.
- What a screen reader says when Back changes the selected tab behind its cursor.
- Whether title and focus written by the app would repair form 2 well enough; not built.
- The probe's apps are reductions; neither real app was run.
