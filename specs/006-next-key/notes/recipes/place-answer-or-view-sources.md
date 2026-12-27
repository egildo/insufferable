# A place, an answer or a view: what the sources require

## The answer

Required: a descriptive title, a focus order that keeps meaning, and focus kept in a page Back brings out of the back-forward cache. Marking the current item, tabs against links, distinct `nav` names and focus after a swap are advice or rest on little. A disabled link may carry `role="link"` and a name, and the earlier "focus on `body`" says nothing about a cached page.

## What I saw

### Back and the keyboard's place

- **read** An inactive document [keeps its focused area](https://html.spec.whatwg.org/multipage/interaction.html#focused-area-of-the-document). A rebuilt one has [restore steps](https://html.spec.whatwg.org/multipage/browsing-the-web.html#restore-persisted-state) for scroll and, optionally, form values. **reasoned** Nothing there restores focus.
- **read** The [test](https://github.com/web-platform-tests/wpt/blob/master/html/browsers/browsing-the-web/back-forward-cache/focus.html) focuses a text field by script, leaves, returns, and expects the same `activeElement` and no `blur` or `focus`. No link, key press or next Tab.
- **observed** ([probe](../../probes/recipe-place-answer-or-view-wpt.mjs) of wpt.fyi's runs): Chrome 159.0.8154.112 and Safari 27.3 pass (26 Dec 2026), as do their dev builds. Firefox 162.0.1 and 164.0a1 fail (18 Dec 2026), firing `blur` then `focus`. **reasoned** It passed the earlier `activeElement` assertions, so it kept the field.
- **read** A page may not be kept ([web.dev](https://web.dev/articles/bfcache)): `unload` listener; `Cache-Control: no-store`; open IndexedDB, WebRTC or WebSocket (Chrome 149+ and Safari allow WebSocket); request in flight; `window.opener`; later eviction.
- **observed** (files of Playwright 1.63) Chromium gets `--disable-back-forward-cache`; Firefox's `playwright.cfg` disables the cache. WebKit: **unknown**.

### `aria-current`

- **read** [ARIA 1.2](https://www.w3.org/TR/wai-aria-1.2/#aria-current): `page` for a page in a set, `step` for a step. Use is described for an item styled as current, with no *must*. One per set is *should*. **reasoned** So one page may carry several.
- **read** [Core AAM](https://www.w3.org/TR/core-aam-1.2/#ariaCurrent) maps it on the desktop interfaces; Android is "TBD".
- **read** [a11ysupport.io](https://a11ysupport.io/tech/aria/aria-current_attribute), 2018–2021: `page` and `step` conveyed by JAWS, NVDA, VoiceOver and TalkBack, not by Narrator or Orca. When *added* to a focused link (2023), NVDA and iOS VoiceOver say it; JAWS, Mac VoiceOver and TalkBack do not.

### A previous page out of reach

- **read** The naming prohibition lifts [when an allowed explicit role permits naming](https://www.w3.org/TR/html-aria/#docconformance-naming). ARIA in HTML itself shows [`<a role=link aria-disabled=true>`](https://www.w3.org/TR/html-aria/#example-communicate-a-disabled-link-with-aria) as a disabled link.
- **read** `aria-disabled` is [supported on `link`](https://www.w3.org/TR/wai-aria-1.2/#link). Disabled elements [*might not* take focus](https://www.w3.org/TR/wai-aria-1.2/#aria-disabled) and *should* look disabled.
- **read** The Authoring Practices [advise](https://www.w3.org/WAI/ARIA/apg/practices/keyboard-interface/#kbd_disabled_controls) dropping a disabled control from the Tab order when neighbours imply it; their example is Previous on a first page (buttons). I found no demand that a disabled link be focusable.
- Leaving it out is conforming ([GOV.UK](https://design-system.service.gov.uk/components/pagination/) treats previous as optional, **read** in its template). Plain text is conforming but, **reasoned**, loses "link, dimmed". No source ranks the three.

### Places drawn as tabs

| Source | Weight | Says |
| --- | --- | --- |
| HTML | none found | no tab element or rule |
| [ARIA in HTML](https://www.w3.org/TR/html-aria/#el-a) | may | `a href` can take `role="tab"` |
| [APG tabs](https://www.w3.org/WAI/ARIA/apg/patterns/tabs/) | recommended | activate on focus if there is no delay; silent on addresses |
| [GOV.UK tabs](https://design-system.service.gov.uk/components/tabs/#when-not-to-use-this-component) | its own rule | not for page navigation, yet each tab has a fragment address |
| [Primer UnderlineNav](https://primer.style/product/components/underline-nav/) | example | tab look; links in a `nav` with `aria-current` |

- **read** GOV.UK's [script](https://github.com/alphagov/govuk-frontend/blob/main/packages/govuk-frontend/src/govuk/components/tabs/tabs.mjs) activates on arrow and sets `location.hash` each time. **reasoned** Back then walks every tab arrowed past; not run.

### Focus after a swapped page

- **unknown** Two searches (not the ACM library) found no later study with participants and nothing on Back. Still [Fable, 2019](https://www.gatsbyjs.com/blog/2019-07-11-user-testing-accessible-client-routing).
- **read** `intercept()` by default [moves focus](https://html.spec.whatwg.org/multipage/nav-history-apis.html#potentially-reset-the-focus) to the `autofocus` element or `body`, traverses included, and [restores scroll](https://html.spec.whatwg.org/multipage/nav-history-apis.html#navigate-event-scroll-focus) on a traverse. `focusReset: "manual"` leaves focus to the app.
- **read** [In](https://github.com/mdn/browser-compat-data/blob/main/api/NavigateEvent.json) Chrome 105, Firefox 147, Safari 26.2.

### Two `nav`s, and the title

- **read** Unique names for repeated landmarks are [APG advice](https://www.w3.org/WAI/ARIA/apg/practices/landmark-regions/#aria_lh_step3), identical twins excepted. I know no WCAG criterion that asks it by name.
- **read** 2.4.2 requires a descriptive title; changing it with a swapped view is said in the informative [Understanding page](https://www.w3.org/WAI/WCAG22/Understanding/page-titled.html).
- **read** [2.4.3](https://www.w3.org/WAI/WCAG22/Understanding/focus-order.html) requires an order that preserves meaning and operation; it names no focus target after a partial change.

## What surprised me

The engines disagree and the test is narrower than its name. Against the brief, ARIA in HTML settles the disabled link by example. GOV.UK says tabs are not page navigation and still gives them addresses.

## What I could not settle

Screen reader output today, installed browsers on Back, and where focus should go on a swapped Back.

## Ten minutes at a Mac

In Safari turn on "Press Tab to highlight each item"; if Firefox or Chrome skip links, turn on the Mac's keyboard navigation.

1. In Safari, Chrome and Firefox open `https://www.w3.org/WAI/ARIA/apg/patterns/`, type `window.kept = 1` in the console, Tab to a pattern's link, Enter, Back, Tab. `kept` is 1 and Tab reaches the next link: place kept. `kept` is 1 and Tab starts over: cached but lost. `kept` is undefined: not cached, so no verdict.
2. Run `python3 -m http.server` in the repository. On `localhost:8000/dev/pagination.html`, in the inspector replace the previous link's `href` with `role="link"`; read the row with VoiceOver. "Previous page, dimmed, link": it works. No name or no "dimmed": it does not.
3. In the same row read the current page. "Current page" heard: the old result holds. Not heard: it does not.
