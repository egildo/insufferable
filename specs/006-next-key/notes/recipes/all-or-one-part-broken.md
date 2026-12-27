# Trying to break "Show me all of it, or let me open the part I want"

## The answer

The page of folds held against every break tried. One break worked, on the panel's lines: a link into a panel inside a panel shows nothing on the first follow, in all three engines. The recipe says that case was not tried; it can now say that it fails, and a loop repairs it.

The assumption attacked first, as carrying the most: a link into a fold opens it and leaves the reader there, keyboard included, whatever an ordinary author does to the content.

## What I saw

All **observed** in Playwright's Chromium 153, Firefox 155 and WebKit 26.6, on the recipe's own markup ([first probe](../../probes/recipe-all-or-one-part-break.mjs), [follow-ups](../../probes/recipe-all-or-one-part-break-2.mjs)). A button was added in the Spanish passage so that the next Tab had somewhere to land. WebKit was driven with Option-Tab.

**The break that worked.**

- Country tabs, with region tabs inside Spain, both behind. Following the link to Galicia selects the region tab but leaves Spain hidden. A second follow shows it. `closest('[role=tabpanel][hidden]')` finds only the nearest hidden panel.
- With the lines walking up every enclosing panel, one follow shows it (in the follow-up probe):

```js
let shown = false
for (let p = target?.closest('[role=tabpanel]'); p; p = p.parentElement.closest('[role=tabpanel]'))
  if (p.hidden) { document.querySelector(`[role=tab][aria-controls="${CSS.escape(p.id)}"]`)?.click(); shown = true }
if (shown) target.scrollIntoView()
```

**Breaks that did not work.**

| Break | Result |
| --- | --- |
| Keyboard only: Enter on the link, Tab, Shift-Tab, Space to close, the same link again | Opens, reopens, and the next Tab is in the passage both times |
| Arriving with `#spain`: typed address, new tab, address changed on the open page | Next Tab is in the passage |
| A fold inside Spain, no `name`, with the link pointing into it | Both open, inner title in view, and print media shows the inner passage |
| A long title ("Spain: carne de membrillo, as made in Puente Genil") at 320 px, text at 200% | Title 111 to 119 px high, still in view under the `8rem` margin |
| Right to left | Opens, title in view |
| An `id` with "ñ" | Opens |
| Panels: a fold inside a panel that is behind | The passage shows |
| Panels: a link in one panel pointing into another, by keyboard | Shows, and the next Tab is in the passage |
| Panels: two tab lists on one page | Each link shows its own passage |

**Two links checked** (read).

- [The `details` element](https://html.spec.whatwg.org/multipage/interactive-elements.html#the-details-element) forbids a `details` inside another of the same name group, and asks authors to weigh the frustration of readers who want several. Both as the recipe says.
- GOV.UK's [tabs](https://design-system.service.gov.uk/components/tabs/#when-not-to-use-this-component) page says not to use them for comparing or reading in order, and to test without them first. Its [accordion](https://design-system.service.gov.uk/components/accordion/#when-to-use-this-component) page allows revealing and comparing, and says an accordion can show several sections at once. Both as the recipe says.

## What surprised me

In Chromium, after a **reload** with `#spain` in the address, the first Tab goes to the link at the top, not into the passage. A page with no folds does the same, so it is the engine and not the recipe. The recipe's table claims the next Tab only for following and arriving, and stays true.

## What I could not settle

- Find, paper from installed browsers and screen readers: the recipe already names these unknown, and nothing here reaches them.
- Print was checked as print media only for the nested fold.
- The loop was tried on two levels and one link, not on reload or Back.
