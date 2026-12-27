# Place, answer or view, built by a stranger

**The answer.** The page can be built from the recipe, and almost all it promises happens. It fails a builder in two places: List or Grid and the trail have no markup, and the remembered tab is lost as soon as the person searches or turns a page.

[The page](./place-answer-or-view-built.html), [the probe](./place-answer-or-view-built.mjs). A stand-in server answers `/pantry`, `/export` and `/recipes`.

## Where I had to guess

| Place | Guess | Result (observed) |
| --- | --- | --- |
| List or Grid: only a link to the segmented control, inside this repository | Two plain radio buttons and my own `:has()` rule, outside any form | Works. It does not look segmented, and `?draw=grid` does nothing |
| The breadcrumb: no markup | `<ol class="breadcrumb">`, by analogy with `pagination` | The kit drew it and its current link |
| `node_modules/…` paths, and the server | `/dist/…` from the repository root, and a stand-in | Works |
| Which list the page numbers belong to | One `nav` under both panels | It shows under either tab |
| Where the address script goes | End of the page | Also works written above the `tabs.js` tag |
| Same-page links in a folding menu need "one more line", kept in another recipe | Left out | Not tried |

## Where two readings were possible

- **"Site" and "Notebook".** Are they one menu shown two ways, or two menus? I built both, as written. The page then starts with two nearly identical lists, though the recipe says a few links can stay on the page.
- **"With this one, a menu that is open…"** "This one" can be the essay's rule or the rule just shown. It holds for the rule shown: opened at 390 px and widened to 900 px, the menu stays a fixed box and its button is gone. Escape puts it back.
- **"Afterwards it does nothing at all."** It means a tab without `type`, inside a form, once the script has arrived. That is what happened. I had to wrap the tabs in a form to see it. It does not say why the same button stops submitting. HTML stops only when `type` is absent and the button carries `command` or `commandfor`, so the kit must be adding one (reasoned).
- **The first page's style rule on the kit page.** "Name the `nav` in the rule" reads as advice to replace it. A builder who keeps it gets dark, bold text on the kit's filled current page number (observed).

## Where what happened differed

All observed in Playwright's Chromium 153, Firefox 155 and WebKit 26.6.

- **A search forgets the tab.** From `#order=date`, Find leads to `/pantry?q=quince`, with By variety in front.
- **So does a page number.** The link to `?page=2` drops the `#order=date`, and By variety comes forward. The recipe does not mention this.
- **Back does not always leave the page.** After the address changed to `#order=variety` by hand (the probe sets `location.hash`, standing in for a paste), Back stayed on the pantry. The table's "She leaves the page" holds for tab presses only.

## What matched

Right arrow selects By date, keeps the keyboard there, adds no history step and leaves the title. Reload and a copied address keep the tab. A link elsewhere in the page keeps it until reload. Without the kit's scripts both lists show and the buttons do nothing. A button with no `type` in a form sends it before the script. The export sends the choice, Back shows it again, and only Firefox keeps an unsent one. The current marks draw as described. Removing the disabled previous item moves "1" by exactly 42 px. Tab skips that item in Chromium and Firefox. Under emulated forced colours the selected tab and current page number look like their neighbours in Chromium and Firefox.

The claims I checked in HTML, ARIA in HTML, WAI-ARIA 1.2 and the Authoring Practices hold (read).

## What I could not settle

- The keyboard on Back: Playwright turns off the kept-page store.
- Opening in a new tab, `no-store`, and screen readers: not tried.
- The script that swaps pages: the recipe gives a table and no markup, so it is not part of the small page.
- Tab past the disabled item in WebKit, which does not Tab to links by default.
