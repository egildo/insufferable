# After the writing

1 January 2027. Steps 3 and 4 of [the plan](../plan.md) are done for the recipes. Nothing is committed.

## What is there

- **All 33 files of `docs/recipes/`.** 31 pages have a check, and all hold in the three engines.
- **The index** lists every page. **21 element pages** link back to their recipes, by the address on Codeberg, which works once this is pushed.
- **The study** has one line at the top of its index that leads to the new pages.
- **The shared helper** runs four browsers at a time, one engine while writing (`ENGINES`), and reads the pages from a copy (`RECIPES`), so that nobody breaks a page somebody else is reading. All seven checks of the pilot use it now.

## How it went

Eight Sonnet writers and eight Sonnet checkers, one to each, in thirty minutes and 3.2 million tokens. [What they reported](./writing-reports.md). I then read every page and mended seven small things: links between pages, one piece of advice with no code, an empty part, one indentation.

**Every writer's pages had something false, and every time a checker found it.** The commonest was an old answer that came back after a reload, beside something new. It would have added a batch twice, written over somebody's change, or moved the wrong row. [The brief](../brief.md) lists the kinds.

## What is left

| | Who | What |
| --- | --- | --- |
| The element pages | 3 Sonnet, 14 pages each | “When not” at a fixed place. 15 of 42 lack it |
| The front door | 1 Sonnet | README, guide, manual and the index of the documents, read against the kit, and leading to the recipes. None of them names the recipes yet |
| Strangers | 3 Sonnet | The same nine tasks as the first time, from the README, and each builds a page that runs |
| Last reading | Opus | What they find, and the close |

At the rate of this step, about 200,000 tokens an agent, that is some 1.4 million more.

## Not settled

- **No screen reader, no installed Safari or Firefox, no phone.** Every page says so.
- **Four pages are nearly full:** `select-all`, `sent-twice`, `refused-by-the-server` and `link-tab-or-radio`, within fifteen words of the limit. The next addition to one of them splits it.
- **`one-element-alone` was tried on the elements as they are now,** not on the version that npm has. It says so, and should be read again on the day of the release.
- **Search with links as results,** from the old recipe on suggestions, has no page.
- **The tooltip leaves when the pointer does,** though the focus is still on its button. Whether that meets WCAG 1.4.13 is open; the page says what happens.
