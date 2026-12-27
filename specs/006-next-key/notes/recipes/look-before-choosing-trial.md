# Look before choosing: the trial

## The answer

Arriving commits nobody when arriving only moves the focus. Plain HTML gives that with links and `details`: Tab looks, Enter chooses. It also gives the opposite with radios, where an arrow both arrives and chooses, so the choice may follow the focus only where choosing costs nothing the person would have to undo: no lost place, no wait, no request.

The [specimen](../../recipes/look-before-choosing.html) holds both. Probes: [plain HTML](../../probes/recipe-look-before-choosing-plain.mjs), [closed branch](../../probes/recipe-look-before-choosing-closed.mjs), [kit tree and tabs](../../probes/recipe-look-before-choosing-tree.mjs). Playwright Chromium 153, Firefox 155 and WebKit 26.6 on a Mac; every `expect` holds.

## What I saw

| What | Word |
| --- | --- |
| Tabbing over two links and a summary changes no address, scroll, branch or radio. Hover does nothing. A click chooses at once, so a pointer has no separate "look" | observed |
| Enter on a link moves the page, and the focus leaves the link for the body | observed |
| Space opens a `summary` and scrolls nothing. Space on a link follows nothing; it scrolled the page 680 px in Chromium and WebKit, 0 in Firefox | observed |
| WebKit's plain Tab passed both links and landed on the summary. Alt with Tab reached them | observed |
| Typing a letter moves nothing on a summary | observed |
| Following an address that points inside a closed `details` opens it | observed |
| HTML runs the same [ancestor revealing](https://html.spec.whatwg.org/multipage/interaction.html#interaction-with-details-and-hidden=until-found) for find-in-page | read |
| A list drawn again with new nodes drops the focus to the body. Moving the focused row with `append` does too; `moveBefore` keeps it (WebKit lacks it) | observed |
| A link whose `click` the page cancels moves nothing and keeps the focus | observed |
| An arrow on a radio focuses and checks it, and here nothing else moves | observed |
| Cancelling that `click` leaves the focus on Price and Weight checked. No `input` or `change` follows | observed |
| The same radios, when `change` scrolls the page: one arrow moves the person. This is the case that comes out the other way | observed |
| Kit tree: arrows send no command; "j" does not reach Jars in a closed branch; Space chooses nothing and scrolls the page; a refused Enter keeps focus and selection; a redraw drops the focus and puts the Tab stop on the selection, not on the row looked at | observed |
| Kit tabs: an arrow chooses. Refused, the focus moves and the old panel stays | observed |
| WCAG says [focus alone starts no change of context](https://www.w3.org/TR/WCAG22/#on-focus); a tab control's new content [need not be one](https://www.w3.org/TR/WCAG22/#dfn-change-of-context) | read |
| The APG [recommends automatic tabs](https://www.w3.org/WAI/ARIA/apg/patterns/tabs/) when panels show without noticeable delay. It is a recommendation, and its test is delay | read |
| The APG [lets a single-select tree](https://www.w3.org/WAI/ARIA/apg/patterns/treeview/) have selection follow focus or not. Enter acts; Space is listed only for multi-select; letter search is recommended | read |

## Where plain HTML stops

One Tab stop for each line, no arrows, no letter search. Only the ring and what the page writes (`aria-current`) tell looked-at from chosen. A tree adds these, and then Space and the redraw are its business (reasoned).

## What surprised me

- With radios, "wait for Enter" is not the platform's default.
- The APG's test for tabs is delay. The brief's fact, whether something moves, is wider; a fact covering both is "what would the person have to undo, or wait for". Joining them is my reasoning.
- A refused radio and a refused tab end alike: the ring on one, the choice on another. A recipe should say this is expected.
- The answer belongs to what the app does on choosing, not to the widget. One tree serves both only because an app may listen for focus.

## What I could not settle

- Find-in-page itself: Playwright cannot drive it. A person with three installed browsers would settle it.
- Whether HTML requires arrows on radios: its `input` page seems silent.
- Screen readers: whether browse mode moves "focus" at all, and what a summary says. Needs VoiceOver and NVDA.
- Whether installed Safari and Firefox match the Tab and Space results.
- How tabularius makes the arrows choose: I did not open it.
