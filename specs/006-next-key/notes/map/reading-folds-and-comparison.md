# Reading: folds and comparison

## The answer

Everything on the page is the only arrangement of the five that serves Find, a link, Back, paper, no script and comparing, at the price of length. The fact that should decide: does any reader need more than one passage, or the whole? If each reader really wants one, use independent `details` with the `id` inside the fold: they keep links and, in current engines, Find, and lose paper unless the page adds a print rule.

## What I saw

Observed means Chromium 153, Firefox 155 and WebKit 26.6 under Playwright unless said: [probe](../../probes/reading-folds-and-comparison.mjs), [follow-up](../../probes/reading-folds-and-comparison-followup.mjs).

- **Observed.** A link to an `id` *inside* a closed `details` opens it, in page or cold, and in a named group closes the others. A link to the `id` of the `details` itself opens nothing.
- **Read.** Links and Find [reveal only ancestors](https://html.spec.whatwg.org/multipage/interaction.html#interaction-with-details-and-hidden=until-found) of the target. Find opens `details` in [Chrome 97, Firefox 139, Safari 26.2](https://github.com/mdn/browser-compat-data/blob/main/html/elements/details.json), the last two partly (no scroll to the match; Firefox fixed in 148).
- **Observed.** Tabs as shipped: the link changes only the address. The first tab stays selected. A link to the tab button selects nothing.
- **Observed.** Authored `hidden="until-found"` is rewritten as plain `hidden` by the element, so the link still fails.
- **Observed.** Ten lines of page script, leaving the element alone, restore the link: put `until-found` back and click the tab on `beforematch`. If the app refuses the tab, two panels show. Not tried on a cold load.
- **Observed.** Back removes the fragment and restores scroll; folds and tabs stay as they are. Reload closes all folds and returns to the first tab; with `#es` it reopens the fold, not the tab. Forward reopened the fold in Firefox and WebKit, not in Chromium.
- **Observed** (PDF, Chromium). `details`, named, tabs and `until-found` each lose two passages and "membrillo". The only sign: three summaries with closed chevrons, or the tab strip.
- **Observed.** In print media, `details::details-content { content-visibility: visible; display: block }` brings every fold back ([Chrome 131, Firefox 143, Safari 18.4](https://github.com/mdn/browser-compat-data/blob/main/css/selectors/details-content.json), read). A like rule on `[role=tabpanel][hidden]` brings back the panels.
- **Observed.** Without the tabs script all passages show. A reader already in the third loses it when the script arrives: scroll stays, text is gone.
- **Observed.** Named group, at the end of the first, second summary pressed: it jumps up 493 px. From 500 px it lands at 7; from 100 at -393, off screen.
- **Reasoned.** Comparing there means switching and remembering.
- **Observed** (Chromium tree). A heading in a `summary` is still a heading, inside a "DisclosureTriangle". So is one inside a `button`.
- **Observed.** Sugar lines align at 1280 px; at 390 they are 700 px apart. A table of sugar, time and yield is 285 by 187 px and fits. So shared rows belong in a table.
- **Read.** The [accordion](https://www.w3.org/WAI/ARIA/apg/patterns/accordion/) reduces scrolling and asks for headed buttons with `aria-expanded`. The [carousel](https://www.w3.org/WAI/ARIA/apg/patterns/carousel/) shows a set in sequence; it asks for previous and next buttons, and a stop control if it rotates.
- **Read.** I found no task where a carousel is best. [Baymard](https://baymard.com/blog/homepage-carousel) and [NN/g](https://www.nngroup.com/articles/designing-effective-carousels/) warn that later slides go unseen; both study promotions, not comparison.

## The table

| Arrangement | Find | Link | Back | Paper | No script | Comparing two |
|---|---|---|---|---|---|---|
| Everything, side by side | yes (reasoned) | yes | scroll only | all | same | wide: yes; phone: far apart |
| `details` | yes in current engines (read) | yes, `id` inside | folds stay open | first opened only; rule fixes | same | both open, stacked |
| Named `details` | same; closes yours (reasoned) | yes, closes yours | fold stays | the open one; rule fixes | same | no |
| Tabs | no (reasoned) | no | tab stays | selected only; rule fixes | everything shows | no |
| Carousel (not built) | unknown | unknown | unknown | unknown | unknown | no (reasoned) |

## What surprised me

A closed `details` survives links that a tab panel does not, yet fails on paper just as tabs do. And the `id` on the `details` itself silently fails.

## What I could not settle

- Find itself: needs a person at the keyboard.
- What VoiceOver and NVDA say for a heading in a `summary`.
- Whether a scrolling-row carousel keeps Find and links; no specimen was built.
