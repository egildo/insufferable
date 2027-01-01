# The plan

[The assessment](./assessment.md) says that the material is good and hard to find, and that the study's working notes are mixed with it. So this is mostly a matter of choosing, moving and rewording. Some pages are new.

## What it should become

**A folder of recipes, `docs/recipes/`, that somebody can use without ever installing insufferable.** Each page answers one question, gives HTML that works as printed, and says what was tried and what was not. The kit has three lines at the end.

It serves three readers, in this order: the author of another design system, who copies; somebody who uses the kit, who arrives from an element's page; and an agent sent to build a screen.

| Shelf | What is on it | What changes |
| --- | --- | --- |
| `docs/recipes/` | How to do a thing in HTML | New: [33 files](./pages.md) |
| `src/components/*.md` | What each element is | “When not” gets a fixed place at the top, with a link to its recipe |
| README, guide, manual | The way in, and the method | They lead to the recipes. Read once against the kit as it is |
| `specs/006-next-key/` | The study, with its evidence | Frozen. 45 of its checks open the old recipes, so they stay where they are, with one line that points to the new ones |

## The work

Opus prepares and judges; Sonnet writes, checks and mends, never more than eight at once. Steps 1 and 2 are done, on 1 January 2027, with eleven agents: [the handover](./notes/pilot-handover.md). Step 3, and step 4 for the recipes, were done the same day, with sixteen more, in 3.2 million tokens: [the handover](./notes/writing-handover.md). That is nearly all I had expected the whole rest to take. Steps 4 to 6 followed the same day, with nine agents and 1.7 million tokens: [the close](./notes/close-handover.md).

| Step | Who | What | Done when |
| --- | --- | --- | --- |
| 1. Ground | Opus | The index, and a test in `pnpm test` that holds the form of every page: its parts and their order, its length, no word of the study, a link from the index and to the element and back, a check of its own | The test passes on the model, and fails on each rule broken on purpose |
| 2. Pilot | 11 Sonnet | `link-tab-or-radio`, `refused-by-the-server` and the three ground pages | I have read all five and corrected [the brief](./brief.md) by what went wrong |
| 3. Writing | 8 Sonnet, 3 pages each | The other 23 recipes, and `one-element-alone` | Every page has its check, seen to fail |
| 4. Checking | 8 Sonnet, one to each writer's pages. The plan had four, and the pilot showed that to be too few | Try to make each page false: paste it into a bare page, press every key twice, take out the script, compare it with the kit and with the source it cites. Mend, and run again | Every sentence that says what happens has been seen, or begins with “We expect” |
| 4. The rest | 4 Sonnet, at the same time | Three take 14 element pages each; one takes the README, the guide, the manual and the index of the documents | Every element page says when not to use it, or that nothing competes with it |
| 5. Strangers | 3 Sonnet who know nothing | The same nine tasks as the first time, and each builds a page that runs | The measures below |
| 6. Last reading | Opus | Every page once, `how-it-was-tried`, the handover | The whole check runs clean |

## How we will know

| | Today | Wanted |
| --- | --- | --- |
| Documents opened before the first answer, from the README | 9, 9, 8 | 3 at most |
| Tasks answered in full | 6 of 9 | 9 of 9 |
| Samples that run as printed with nothing of the kit | 45 of 65, by reading | All, in three engines, except on the page about our elements |
| Element pages that say when not to use the element | 27 of 42 | 42 |

## Five choices

Accepted on 1 January 2027, as recommended; [the ruling](../../decisions.md#the-recipes-five-rulings).

1. **Where.** `docs/recipes/`, written fresh, with the study left as the archive. The other way is to move the old pages and clean them: it breaks 45 checks and keeps the old shape.
2. **How general.** The kit is named only in the last lines. The other way, a part “With the kit” on every page, serves our own apps better and everybody else worse. Our users have the element pages.
3. **The licence.** MIT covers the words and the code, but asks whoever copies a good part to carry our notice. I would put the samples of the recipes under [0BSD](https://opensource.org/license/0bsd), which asks for nothing, and leave the rest under MIT. It takes one sentence, and we say how to cite.
4. **A website.** Afterwards, as its own piece of work. Codeberg shows Markdown well and cannot run a sample, so a site with each example live is worth having, and BelType could build it. Codeberg Pages has just changed how it publishes, and that needs a look first.
5. **The npm package.** Leave the recipes out of it. They are for reading, and the element pages that do ship link to Codeberg.

## Not in this round

The three faults found in the kit, listed in [the assessment](./assessment.md#found-on-the-way-about-the-kit). Listening with a screen reader, which no agent can do: each page says so, and has room for the result.
