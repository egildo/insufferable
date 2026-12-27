# Tabs: is the panel that shows the selected tab's?

**The answer.** Not always. Removing the selected tab, or pointing it at another panel, leaves two panels showing, and `tabs.md` says nothing of what else an app must do: late or replaced panels, an app's own `display`, `hidden` on a tab, the focus. No app in use was found doing what breaks it: practical-pig removes only an unselected tab.

Evidence: [probe](../../probes/element-tabs-panels.mjs), Chromium 153, Firefox 155, WebKit 26.6, alike in all three.

## What I saw

All rows are observed.

| Case | Result | Belongs to |
| --- | --- | --- |
| Selected tab removed | Its panel and the next both show | element |
| Same, focus on it | Focus falls to the page | app; say so |
| Selected tab pointed elsewhere | Old and new both show | element |
| Control: unselected tab removed | One panel | |
| Removed tab put back marked, in front | Takes the selection again | nobody |
| Tab with `hidden` | Right selects it; focus stays behind, and is stuck | document |
| App answers 500 ms late | Old panel stays; focus and arrows run ahead. Refused: Tab goes to the panel in front | document |
| Panels outside the parent, or in the shadow root | Work | |
| Panels inserted later than the strip's task | All show until the strip changes | document |
| Hidden panel replaced by a new element | Two show | document |
| `display: flex` on a panel | Beats `hidden`; two show | document |
| `hidden` in markup, script refused | Only the first is reachable (control without: all) | document |
| 320 px, End and Home, both directions | Focused tab wholly in view; page stays | |
| Press on a half-seen tab | Selected, scrolled in | |
| App selects a tab out of view | Strip does not follow | element, low |
| Count 9 to 1,204 | Later tabs shift 25 px; one at the far end is cut | nobody |
| Demo, "See the recipe" | The link is in Notes, so Pantry cannot be in front. Only the address changes | settled in recipes |

**The repair, on a patched copy** (observed): the strip hides a panel it wired once no tab names it. Moving a tab to another strip ends as today, and practical-pig's lines are unaffected. One break: an app that keeps the panel and writes `hidden = false` in the same task is overruled; a frame later it holds. Neither tool relies on "left as it stands" (read). **View:** repair it, and say "to keep such a panel, unhide it afterwards". practical-pig's comment at line 427 ("nothing else would hide it") shows someone met this (read).

**Hidden tab.** Neither tool hides one (read: searched `pick.html` and `src/inspect`). One sentence is enough: remove a tab, or write `disabled` with `hidden`.

**The demo's tabs.** Recipes, Pantry and Notes are all places, so links. Nothing else there should be tabs: List and Grid are rightly radios, and a cook needs ingredients and method together (reasoned).

## `tabs.md` against the code

| Sentence | Code |
| --- | --- |
| On focus the element uses "`scrollIntoView` with `inline: 'nearest'`" | `if (box.left < strip.left) this.scrollLeft -= strip.left - box.left;` |
| It writes again when the app "writes one of the attributes it reads" (`command` is listed as read) | `attributeFilter: ['aria-selected', 'aria-controls', 'aria-disabled', 'disabled']` |
| "Tab again goes on to the panel" | `panel.tabIndex = 0` only; Tab follows document order, and the panel may be elsewhere (reasoned; `dev/tabs.html` has Refresh between) |

The header of `tabs.css` wrongly credits the browser with the scroll too.

## What surprised me

- tabularius writes `hidden` on three panels and is right to: its panels are filled by script, so nothing is lost, and nothing flashes. This argues against the map's "`hidden` is never written by hand" (read).
- Both tools and the demo already work round `display` beating `hidden` (read).
- A likely fault in practical-pig: `setMode` waits for 3D, then writes it even if Plan was pressed meanwhile (read; shape observed, app not run).

## What I could not settle

- What a screen reader says of the orphaned `tabpanel`.
- Whether either tool's strip overflows on a real screen, which decides whether the strip should follow the app's selection.
- Touch.
