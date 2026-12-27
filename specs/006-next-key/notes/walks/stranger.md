# A stranger's two walks

## The answer

Plain HTML is enough until the server says no, or says nothing. A refusal, a wait, a save that worked and a search that found nothing are only said if the server writes it. In the app with its own prefix, copying from the documents mostly fails silently.

Probes: [walk-stranger.mjs](../../probes/walk-stranger.mjs) (plain HTML, its own server, keys only) and [walk-stranger-app.mjs](../../probes/walk-stranger-app.mjs). Engines: Chromium 153.0.8010.12, Firefox 155.0, WebKit 26.6, all under Playwright. "All three" means those.

## The settings form

| Moment | What the person got | Word |
| --- | --- | --- |
| Empty or malformed email, Enter | Nothing sent, focus on the email field, a browser message worded per engine and absent from the accessibility tree. Enough to find the field | observed, all three |
| A good form, saved | A fresh page, the same title, focus at the top, no word that it saved | observed, all three |
| Refused by the server, message as a paragraph above the form | Same title, focus at the top, no live region. No answer | observed, all three |
| Refused, with `autofocus`, `aria-invalid`, `aria-describedby` and a title beginning "Not saved" | Focus on the field, marked invalid. Enough, and all of it the server's writing | observed, all three |
| Either refusal | Name, email and checkbox came back because the server wrote them. The password was empty | observed, all three |
| Server error, with a page or a blank one | The error text or a blank page. Back returned the values, not the password | observed, all three |
| Connection dropped without an answer | Chromium showed its error page. Firefox showed a blank page. WebKit stayed on the form and said nothing | observed |
| An answer of "204, nothing to show" | The page did not change at all. No answer | observed, all three |
| A slow answer | The button stayed enabled and Enter was taken again: three presses, three posts. No answer | observed, all three |

## The search

| Moment | What the person got | Word |
| --- | --- | --- |
| Type, Enter | The form submits by itself. Enough | observed, all three |
| No matches, server writes an empty list | An empty list and the same title. Focus at the top. The field still holds the query. No answer | observed, all three |
| No matches, server writes a heading, a "show all" link, the title and `autofocus` | All arrive, focus in the field. Enough | observed, all three |
| Getting back to the field without `autofocus` | Three presses of Tab in Chromium and Firefox, one (Option+Tab) in WebKit, on a page with two links before it | observed |
| Escape in the field | Chromium and Firefox empty it, WebKit does not. Nothing is submitted, so "No results for zzz" stays under an empty box | observed |
| A `datalist` with no match | The field keeps the text; the tree says nothing about suggestions | observed, all three. What is drawn is unknown |

## What an author gets wrong in `examples/app`

The prefix is `quince`; the probe serves the build already in the folder.

| Copied from the documents, or from the example | What happens | Word |
| --- | --- | --- |
| `<insufferable-tabs>` with the app's script | No role, both panels shown, console silent | observed, all three |
| `<quince-tabs>` with the README's `dist/components/tabs.js` | The same | observed, all three |
| The manual's listener, `matches('insufferable-tabs#views')` | Never matches, so the element selects the tab the app meant to own. No error | observed, all three |
| The manual's `from 'insufferable/commands.js'` with no import map | The module does not run; a console error | observed, all three |
| An icon from an element's document, such as `heart`, `list-tree` or `printer`, not in the app's six | An empty box. The warning points at `src/icons.ts`, not at the app's config | observed for `heart`; read for the others |
| A sortable table, a tree or a breadcrumb in this app | The stylesheet's marks are Tabler characters, dropped when the app names `icons`. The sort arrow is gone ([kit](../../probes/walk-stranger-glyphs-kit.png), [app](../../probes/walk-stranger-glyphs-app.png)); the [guide](../../../../guide.md) does not warn of it | sort arrow observed; rest read from the font |
| A calendar in this app | It asks for `chevron-left` and `chevron-right` by name ([calendar.ts](../../../../src/components/calendar.ts)), which the app does not list | read |
| `#quince-tabs-1`, or `--quince-color-accent` | Neither exists. Generated ids stay `ins-tabs-1`, properties stay `--ins-` | read |
| Removing a label, as the example does | Focus falls to the top of the page. [Chips](../../../../src/components/chips.md) says the app moves it; the example does not | observed, all three |
| The example's `--remove` listener | It takes the nearest `li` of whatever sent `--remove`, without asking which list. It spells the command by hand | read |
| "See the recipe", a link to a tab's hidden panel | The address changes, the panel stays hidden, focus goes to the top | observed, all three |
| "Discard the draft", then Discard | The dialog closes with the value `discard`; nothing reads it, and the draft stays | observed, all three |
| "Add a variety", then Enter | The page reloads and the entry is gone: the fields have no `name`, the form no destination. The second tab is no longer in front | observed, all three |
| The menu's items, the Search and Settings buttons | Wired to nothing | read |

## What surprised me

- A dropped connection made the browser send the post again, unasked: two posts in Chromium, ten in Firefox, for one press. My server closed the socket before answering, which is one kind of failure only. A save cannot count on one press meaning one post.
- WebKit's plain Tab goes from the password field past the checkbox and Save. Option+Tab reaches them. A walk in Safari with Tab alone would report a form with no button.
- Naming `icons`, the ordinary step of making the kit your own, removes the table's sort arrows.
- The build in `examples/app` is older than `dist/` (its tabs lack the scroll-into-view) and ignored by git, so a checkout can carry a stale one.

## What I could not settle

- What a screen reader says on the refused page, including an autofocused field's description.
- Whether the validation message is seen and heard, and for how long: a headed installed browser would show it.
- Whether installed browsers keep values after Back, or resend a dropped post. Playwright changes caching.
- What a `datalist` draws when nothing matches.
