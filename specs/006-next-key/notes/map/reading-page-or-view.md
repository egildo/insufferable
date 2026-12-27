# Page or view

## The answer

A real page load gives the title, a start at the top, scroll on Back, Forward and reload, and a new tab on the modified click, for no code. A bare swap with `pushState` breaks Back, title and new tab; [repairing it](../../probes/reading-page-or-view/repaired.js) took 28 lines, swap included, and `navigation.intercept()` leaves the title and a choice about focus. Deciding fact (reasoned): if someone opening the address afresh must see that thing, it is a page with an `href`; if it is already in the document and a reload may forget it, it is a view.

## What I saw

Observed with [the probe](../../probes/reading-page-or-view.mjs): Chromium 153, Firefox 155, WebKit 26.6 under Playwright, 390 × 600, links followed by Enter.

| Moment | Real page load | Bare swap | `intercept()` alone | The app writes |
| --- | --- | --- | --- | --- |
| Follow: title | follows | stale | stale | `document.title` |
| Follow: scroll, focus | top, `body` | list's scroll kept, `body` | top, `body` | scroll to top, unless `intercept` |
| Back | list, title, scroll | **recipe still shown** | list and scroll | a `popstate` swap |
| Forward, reload | recipe, title, scroll | scroll kept; title stale until reload | the same | title |
| Modified click | new tab | **no tab** | new tab | a guard in the handler |
| Typed search text | gone on the next page, returns on Back | stays | stays | nothing |

- On Back after a real load, focus was on `body`, though scroll returned. The next Tab went to "All recipes" at the top.
- After an `intercept` swap the next Tab differs: Chromium goes to "All recipes", as after a load; WebKit goes on from where the removed link was; Firefox goes to the search field.
- The repair passed heading, scroll and title at all four moments; the bare swap did not. It focuses the new `h1`, so after Back the next Tab is "Recipe 1": the list place is still lost.
- With script off, link and Back work.
- Reload of a pushed address works here only because the file exists on the server.

Read: by default `intercept` focuses the `autofocus` element or `body`, and handles scroll after the handler ([HTML](https://html.spec.whatwg.org/multipage/nav-history-apis.html#navigate-event-scroll-focus)). It is newly Baseline ([MDN](https://developer.mozilla.org/en-US/docs/Web/API/NavigateEvent/intercept)).

**Search**, the probe playing the server:

| Twelve results, or none | What says how many |
| --- | --- |
| Page loads | the title and text the server wrote; no live region |
| `intercept` alone (it took the GET form unasked) | text arrives with `main`; title stale; no live region |
| Only the list swapped | nothing |
| The same, plus a `role="status"` already in the page ([search.js](../../probes/reading-page-or-view/search.js), 10 lines) | the status holds "12 results for twelve" or "0 results for none" |

Read: a count added without a change of context is a status message ([4.1.3](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html)); a swapped view should change the title ([2.4.2](https://www.w3.org/WAI/WCAG22/Understanding/page-titled.html)); [focus order](https://www.w3.org/WAI/WCAG22/Understanding/focus-order.html) gives no rule for a swap.

**Where to focus.** Read: [Marcy Sutton with Fable, June 2019](https://www.gatsbyjs.com/blog/2019-07-11-user-testing-accessible-client-routing), five sessions on prototypes. Screen reader users preferred a heading to a reset to the top; magnifier users struggled with large focused boxes. The authors ended on a focused skip link plus a live region. Small, old, no Back. The rest I saw was opinion or secondhand.

**Tabs in `dev/demo.html`.** Observed: choosing Pantry leaves address and title alone; reload returns to Recipes; `#pantry` still opens Recipes; Back leaves the page. The gain: typed text survives switching and nothing loads (it survived reload only in Firefox). Reasoned: "Recipes, Pantry, Notes" read as places. As places they would be links in a `nav`; as tabs the example wants passages nobody would send or reload to. This is advice about the example, not a call for a router.

## What surprised me

- `intercept` restored scroll in all three engines, but not focus.
- A real load also drops the keyboard place on Back, which people may blame on swapped pages.

## What I could not settle

- Back in installed browsers. No page came back from the back-forward cache here, and with it focus may survive. Try by hand in Safari, Chrome and Firefox.
- What a screen reader announces.
- Whether focus on the followed link beats the heading on Back. No research found.
- `intercept` plus title and focus was not built; "a few lines" is reasoned.
- The repair saves scroll on `scrollend`, which older Safari may lack.
