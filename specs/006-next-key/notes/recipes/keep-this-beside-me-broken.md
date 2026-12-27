# Keep this beside me: trying to break it

## The answer

It breaks. The weightiest assumption is that a heading inside the window is a heading the person can see. An author's header that stays at the top covers it, so the panel opens unseen and the focus stays on the row. Two smaller changes also break it: another button in a row, which the recipe names as harmless, and the same batch listed twice.

## What I saw

All **observed** with [the probe](../../probes/recipe-keep-this-beside-me-break.mjs), on the recipe's printed page and its shell specimen, by keyboard, in Playwright's Chromium 153, Firefox 155 and WebKit 26.6. Alike unless said. The control, the page as printed at 800 px, shows the heading.

### Breaks that worked

| The change | What happened |
| --- | --- |
| A header 5rem high with `position: sticky`, 40 more rows, 1200 px, scrolled down | The panel's heading lies under the header. The script counts it as seen, so the focus stays on “Show batch 30”. A second press on that button would put away a panel never seen (**reasoned** from the script) |
| A “Print label” button in a row | Pressing it opens the panel on that batch, and the button takes `aria-expanded="true"` |
| Batch 3 also listed first, as picked lately | A note typed from one copy is missing from the other. The note belongs to the row, not the batch |
| Shell at 900 px: a second pane with its own empty required field, both closed, Save | Chromium and Firefox open the second pane, and Name stays hidden. Saving again gives the same. WebKit leaves the focus on Save the first time |

The second is the plainest: the recipe says “What should not: … another button in a row”. The handler takes any button in the list.

**Repairs, tried for two.** `target.closest('button[aria-controls="panel"]')` keeps the panel shut. For the header, `top: 6rem` on the panel clears it. The second is the page author's job, so the recipe would have to say it: whatever stays at the top or bottom must not lie over the panel. It was tried at the wide width only.

**Not tried as repairs.** Keeping notes by the batch's address, not on the row, would mend the second copy (**reasoned**). The two panes need `invalid` to act on the first field only (**reasoned**). Nothing is lost there: once the second field is filled, Save should reach Name.

### Breaks that did not work

- A long file name as a batch name, at 800 and 1024 px. At 800 the panel reaches 122 px past the window and the page scrolls sideways, but the heading stays in view.
- A list of crates nested in a row: filter and Close behave.
- Right to left, at 1200 px with the long name, and at 390 px.
- A script that runs late: no button is offered that does nothing.
- A required Note as well as Name, in one closed pane: Save opens it on Name.
- Two panes at 1200 px: both open, and the focus is on Name.

### Links

| Said | Found (**read**) |
| --- | --- |
| The platform remembers only the opening | Holds. [`show()`](https://html.spec.whatwg.org/multipage/interactive-elements.html#dom-dialog-show) returns early on an open dialog, and records the focused element only when it opens it |
| WCAG wants a single pointer without dragging, and the keyboard alone does not count | Holds. [The criterion](https://www.w3.org/TR/WCAG22/#dragging-movements) says so at level AA. [Understanding](https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html) says keyboard equivalence does not by itself meet it |
| The browser asks before closing only after the person has used the page | Holds. [The steps](https://html.spec.whatwg.org/multipage/browsing-the-web.html#steps-to-fire-beforeunload) require sticky activation |

## What surprised me

The row count and the header are ordinary things, and the recipe's own reason for taking the person to the heading is that a press must not seem to do nothing.

## What I could not settle

Whether installed browsers and screen readers behave as these engines do. A bar fixed at the bottom, and a header over the panel in the narrow layout, were not tried.
