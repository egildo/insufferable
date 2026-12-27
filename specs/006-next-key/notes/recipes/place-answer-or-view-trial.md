# A place, an answer or a view: trial

**The answer.** Yes, the three strips keep three different promises, by keyboard, pointer and without script. The marks of place are truthful only with page help: the kit does not draw "current" in a plain `nav` or in steps, and under forced colours its selected tab, current page number and checked segment look like their neighbours.

[Specimen](../../recipes/place-answer-or-view.html), [neighbour](../../recipes/place-answer-or-view/recipes.html), [behaviour probe](../../probes/recipe-place-answer-or-view-trial.mjs), [marks and menu probe](../../probes/recipe-place-answer-or-view-marks.mjs). "All three": Chromium 153.0.8010.12, Firefox 155.0, WebKit 26.6 under Playwright.

## What I saw

All **observed** unless marked.

| Moment | Place (link) | Answer (radios) | View (tabs) |
| --- | --- | --- | --- |
| Address, title | both change | `?part=pantry` after submit | neither; no history entry |
| Modified click | new tab | none | none |
| Back | title and scroll return; focus on `body`; next Tab is the first link | chosen radio shows | first tab selected again; typed text kept |
| Reload | same page | Firefox keeps the unsent choice, the others drop it | first tab; typed text kept in Firefox only |
| Script off | works | works, sends the same | both panels show; buttons drawn but dead |

- With or without `segmented`, by Enter or button, the same answer travels. Reset returns to the default. Firefox's modified click on a radio did not choose it.
- **Tabs in a form, no `type`.** Before the module arrives, pressing a tab submits, and sends no choice. After it, click, Enter and arrow send nothing. **read** A button with `command` and `commandfor` and no `type` [is not a submit button](https://html.spec.whatwg.org/multipage/form-elements.html#the-button-element). So the fault exists only in the interval, and `type="button"` closes it.
- **Previous page without `href`** (`role="link"`): click, Enter and modified click lead nowhere; Tab skips it; Chromium lists a disabled link with its name. The markup in `pagination.md` follows all three ways in all three. Leaving the item out moves "1" 42 px toward the start.
- **Weight.** The medium current link moves its neighbour by under 1 px between the two pages.
- **Forced colours** (emulated). The current link still differs: no underline, heavier. Current page number, selected tab and checked segment do not differ to the eye in Chromium and Firefox. WebKit reports the emulation but keeps the kit's colours, so it proves nothing.
- **A kit link rule for `aria-current`** (routed). Written `a:any-link[aria-current=page]`, it beats the pagination: dark text on the accent at rest and under the ring. Written `a:any-link:where([aria-current=page])`, breadcrumb and pagination are unchanged at rest, pointer and ring.

## The folded menu

- Least CSS that undoes the popover box above 40em: `#site-menu { all: unset; display: block }`. At rest it computes like a `nav` without `popover`. The essay's rule keeps a narrow, centred, bordered box.
- Opened narrow, then widened, it stays open over the page and its button is gone. In Chromium and Firefox no CSS I tried returned it to the flow. `display: contents` did in WebKit only. **reasoned** It needs script, or is accepted as a rare case.
- A link to another page arrives with it closed, and Back shows it closed.
- At 390 px the open box sits mid-screen over the content.
- 320 px, both directions, both pages: no sideways scroll. Right to left, tab arrows reverse; the pagination chevrons point the wrong way, which `pagination.md` leaves to the app.

## What surprised me

- The module's own `command` attribute is what stops a type-less tab submitting.
- Forced colours erase three of the kit's selection marks at once. This is a fault in `tabs.css`, `pagination.css` and `segmented.css`, outside this recipe.
- The specimen's page rule must name its hosts. A broad `nav [aria-current]`, unlayered, would repaint the pagination.
- The legend is hidden, so the visible question is a second element, here `aria-hidden`.

## What I could not settle

- The specimen has no server: the answered page shows the default radio, not the address's, and `?page=2` still marks page 1. A server must write `checked` and `aria-current`.
- Screen readers, installed browsers, touch, and a real high-contrast theme.
