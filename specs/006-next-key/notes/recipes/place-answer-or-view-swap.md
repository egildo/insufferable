# What a script must put right when it swaps the page

## The answer

No, `navigation.intercept()` is not a small answer. To pass sixteen checks the script needed [33 lines](../../probes/recipe-place-answer-or-view-script.mjs) without comments; the 28-line `pushState` repair fails ten of them. It gives scroll by itself; title, menu mark, focus, late and failed answers, and a page with another `head` are still the app's.

## What I saw

All observed with [the probe](../../probes/recipe-place-answer-or-view-swap.mjs): Chromium 153, Firefox 155, WebKit 26.6 under Playwright, 390 × 600. A real load's focus on Back is "with the back-forward cache off". [HTML](https://html.spec.whatwg.org/multipage/nav-history-apis.html#navigate-event-scroll-focus) (read) orders it: handler, focus reset unless focus moved, scroll.

| Moment | A real load gives | After a swap, who writes it | Lines |
| --- | --- | --- | --- |
| Address, Back, Forward | yes | platform, through `intercept` | the listener, about 5 |
| `main` | yes | app | 3 |
| Title | yes | app | 1 |
| Current mark in a `nav` outside `main` | the server's | app. **A swap of `main` leaves it on the wrong page** | 1 |
| Scroll: top, or restored | yes | platform, if focus moves late | 0 |
| Focus going forward | `body`; next Tab to the menu | app, if it wants the `h1`; more than a load gives | 3 |
| Back to the followed link | no: `body` | app; more than a load gives | 3 |
| Second of two quick links | yes | app: `event.signal` on the `fetch` | 1 |
| Address waits for the answer | yes | app: `precommitHandler` | 3 |
| 404, 500, dead line, other `lang` or stylesheet | yes | app: hand back to the browser | 12 |
| Modified click, `target` | new tab | nobody: no `navigate` in this tab | 0 |
| Fragment, download, other origin, POST | yes | app: leave them alone | 1 |
| Something is happening | browser's own sign, not observed | nothing in the page; app | not written |

- **Focus and scroll.** With eight items added above the list, `focus({ preventScroll: true })` left the link off screen everywhere; plain `focus()` did too in WebKit. `event.scroll()` first cured Firefox and WebKit, not Chromium, which restored afterwards. Focusing after `navigation.transition.finished` worked in all three.
- In Chromium, focusing the `h1` inside the handler also lost the restored scroll on Forward.
- **Ring** on `h1` and link: after the keyboard everywhere, after a pointer in WebKit only.
- **Link gone on Back.** Focus goes to the `h1`, above the restored scroll, so off screen. The next Tab starts at the top. A real load gives `body`.
- **Slow answer (2 s).** With `precommitHandler` the old address and list stay; `repaired.js` shows the new address over the old list.
- **Failures with `repaired.js`.** 404: `main` and its heading are gone, and the title says 404. Dead line: old list, new address. Another `lang` and stylesheet never arrive.
- **GET form.** The script takes it; `repaired.js` leaves it.
- **Removing repairs.** Several break more than one check, so "exactly one" does not hold. The late focus, `signal` and the `canIntercept` guard matter in some engines only.
- **Not needed:** `focusReset`, `event.scroll()`, `answer.ok` (the `head` test catches a bare error page).

## What surprised me

- `location.reload()` is no honest fallback after `pushState`. Onto a page without the script, Back then changes the address and keeps the error page. `location.replace` helped only in Firefox. Hence handing back before the address changes.
- Firefox fires a second `navigate` for a `download` link, with `downloadRequest` null. The guard has to read `event.sourceElement`.
- Handing back stops whatever justified the swap.

## What I could not settle

- What installed browsers show during a slow intercepted navigation, and whether a plain Back keeps focus there.
- `precommitHandler` in installed Safari. [MDN's data](https://github.com/mdn/browser-compat-data/blob/main/api/NavigateEvent.json) (read) says 27.3; Playwright's 26.6 ran it. Without it that trap returns.
- A failed answer on Back or Forward: the script reloads there, which was not tried.
- What a screen reader says of focus moved this late.
- WebKit's automation holds a click until the navigation commits, so the slow and race checks click from inside the page.
