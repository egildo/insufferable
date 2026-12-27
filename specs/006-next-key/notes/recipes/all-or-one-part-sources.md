# All or one part: sources

## The answer

No source states our rule. They agree that tabs and one-at-a-time groups are poor for comparing. They disagree about independent folds, where GOV.UK allows comparing, and the other systems draw the line at needing "most or all" or "several", not two.

## What I saw

Every row is **read**.

| Claim | Strength | Source |
| --- | --- | --- |
| `details` is wrong for tabs, menus and footnotes | *must* | [HTML: details](https://html.spec.whatwg.org/multipage/interactive-elements.html#the-details-element) |
| Weigh whether an exclusive group frustrates people who open many, or want several at once | advice to authors ("should consider") | same |
| Never two open in one group, by markup or script; no group member inside another | *must* | same |
| A `summary` may hold phrasing content and headings | *must* (content model) | [HTML: summary](https://html.spec.whatwg.org/multipage/interactive-elements.html#the-summary-element) |
| `summary` has no ARIA role; platforms map it to a button or disclosure triangle. Nothing I found promises an inner heading stays a heading | *must* (mapping); the promise is absent | [HTML-AAM](https://www.w3.org/TR/html-aam-1.0/#el-summary), [ARIA in HTML](https://www.w3.org/TR/html-aria/#el-summary) |
| A link opens a `details` only if the target is in its content. An `id` on the `details`, the `summary` or a heading in the `summary` does not open that `details` | *must* (algorithm) | [ancestor revealing](https://html.spec.whatwg.org/multipage/interaction.html#ancestor-revealing-algorithm) |
| Find should search closed folds; on choosing a match the algorithm runs | *should*, then a stated step | [HTML: Find](https://html.spec.whatwg.org/multipage/interaction.html#interaction-with-details-and-hidden=until-found) |
| Following the same link again still scrolls, so reveals again | *must* (algorithm) | [fragment navigation](https://html.spec.whatwg.org/multipage/browsing-the-web.html#scroll-to-fragid) |
| No standard opens a closed `details` on paper. CSS offers a rule authors can write | nothing found | [Rendering](https://html.spec.whatwg.org/multipage/rendering.html#the-details-and-summary-elements), [`::details-content`](https://drafts.csswg.org/css-pseudo-4/#details-content-pseudo), [CSSWG 2084, closed with a print snippet](https://github.com/w3c/csswg-drafts/issues/2084#issuecomment-3188365883) |
| An accordion puts each button inside a heading; `details` does not. No "when not", here or in [disclosure](https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/) or [tabs](https://www.w3.org/WAI/ARIA/apg/patterns/tabs/) | recommendation | [APG accordion](https://www.w3.org/WAI/ARIA/apg/patterns/accordion/) |
| No `details` for what most readers need | a system's advice | [GOV.UK details](https://design-system.service.gov.uk/components/details/#when-not-to-use-this-component) |
| An accordion can suit readers who "reveal and compare"; test without one first | a system's advice | [GOV.UK accordion](https://design-system.service.gov.uk/components/accordion/#when-to-use-this-component) |
| No tabs for comparing or reading all in order. Their tabs are untested with users | a system's advice | [GOV.UK tabs](https://design-system.service.gov.uk/components/tabs/#when-not-to-use-this-component), [research](https://design-system.service.gov.uk/components/tabs/#research-and-testing) |
| Need most or all: use plain text | a system's advice | [USWDS accordion](https://designsystem.digital.gov/components/accordion/) |
| Need several at once: show all. Accordions often print badly | advice (2023) | [NN/g](https://www.nngroup.com/articles/accordions-on-desktop/) |
| GOV.UK's accordion uses `until-found`, opens on `beforematch`, remembers sections per session, writes no address | an example does it | [accordion.mjs 6.6.0](https://github.com/alphagov/govuk-frontend/blob/v6.6.0/packages/govuk-frontend/src/govuk/components/accordion/accordion.mjs) |
| Its tabs write the hash (so Back moves between tabs) and follow `hashchange`, for a tab's own address only. A link to something inside a hidden panel does nothing. No `until-found` | an example does it | [tabs.mjs](https://github.com/alphagov/govuk-frontend/blob/v6.6.0/packages/govuk-frontend/src/govuk/components/tabs/tabs.mjs), [styles](https://github.com/alphagov/govuk-frontend/blob/v6.6.0/packages/govuk-frontend/src/govuk/components/tabs/_mixin.scss) |
| Built CSS of GOV.UK 6.6.0, NHS 10.7.2 and USWDS 3.14.0: no print rule opens closed sections or panels | an example does it | releases on unpkg |
| NHS tabs follow the hash like GOV.UK's. USWDS's accordion is one-at-a-time unless opted out, with no address or `until-found` handling | an example does it | [NHS](https://github.com/nhsuk/nhsuk-frontend/blob/v10.7.2/packages/nhsuk-frontend/src/nhsuk/components/tabs/tabs.mjs), [USWDS](https://github.com/uswds/uswds/blob/v3.14.0/packages/usa-accordion/src/index.js) |
| Testers often overlooked content behind horizontal tabs (product pages; no count given) | a study (2018, updated 2026) | [Baymard](https://baymard.com/blog/avoid-horizontal-tabs) |
| 20 people read papers. A fisheye view (passages shrunk until asked for) was faster and left less incidental learning than the other two layouts | a study (2001) | [Hornbæk, paper 5](https://di.ku.dk/forskning/Publikationer/tekniske_rapporter/tekniske-rapporter-2002/02-05.pdf) |

**Where they disagree.** GOV.UK lets an accordion serve comparison; NN/g says show everything when several are needed. What separates them is whether sections stay open together (they do in GOV.UK's, which also has "show all") and how many the reader needs. So "two" is too strict for independent folds with short passages, and right for tabs and exclusive groups. USWDS defaults to one-at-a-time.

The GOV.UK tabs make the tab linkable, not the passage inside it. Writing the hash on each click avoids the twice-followed-link hole in our ten lines (**reasoned**).

## What surprised me

The HTML standard itself cautions against exclusive groups. GOV.UK's hidden panels are hidden from a width upwards in every medium, so an A4 print probably loses them (**reasoned**, not printed). I found no reason given anywhere for printing sections closed.

## What I could not settle

- No study found of comparing across folded, tabbed and visible text.
- Would not open: `dl.acm.org` (403), `hjemmesider.diku.dk` (timeout), `kasperhornbaek.dk` and a Northeastern copy of the paper (404).
- One search of WHATWG issues for `details` and `print` showed none deciding it; not exhaustive.
