# Should the standard and its tests change?

## The answer

A little. Three short checks on the files (a reference to an id that is not there, a command button with no `type`, a “disabled” link with an `href`) find all four faults that reading could reach. But of 68 faults, 50 show only in a browser. So the manual's section 10, that mounting an element “proves little the function tests did not”, does not hold here.

## The sort

**Reasoned**, by hand, from [the findings by element](../../map/elements.md). [The probe](../../probes/element-standard.mjs) holds the lines and counts them. Requests to add a sentence, with nothing broken, are left out.

| Could have been caught by | Faults | Hesitated |
| --- | --- | --- |
| A pure function test | 3 | 2 |
| Reading the files | 4 | 0 |
| A browser only | 50 | 5 |
| No test: a judgement | 11 | 2 |

## The reading checks

**Observed**: [the probe](../../probes/element-standard.mjs), Node 25.6.1, 48 pages and 54 fenced blocks. Each check spoke on a broken sample and was silent on a correct one.

| Check | True | False | Lines | Yield |
| --- | --- | --- | --- | --- |
| Missing id, pages | 2 | 1 | 4 | `shell.html` has no `styles-title`; `status.html` is harmless; the skeleton's `who` arrives by script |
| Missing id, fences | 0 | 7 | | Excerpts point outside themselves |
| Same id twice | 0 | 0 | 4 | Nothing |
| Untyped button, as briefed | 367 | 40 | 9 | The 40 submit their own form; drop “in a form” |
| Disabled link with `href` | 3 | 0 | 3 | One fault: pagination's document, its page, the index |
| Heading jump | 1 | 0 | 12 | The same missing heading again |

None of the 367 is dead where it stands; they fail when copied into a form, and all would need editing.

## The six guardrails, past `BASIC`

**Observed**, on the other 20 names.

| Guardrail | What fails | Does a reader miss it? |
| --- | --- | --- |
| A page and a document | Nothing | |
| Twelve headings | All 20 | Mostly shape. Of the five with a module, only the splitter says nothing of life without script |
| No colour by hand | Already runs on framed pages | |
| Figures follow tokens | 10 figures, 7 documents | Little, until a token moves |
| Variants in a state table | 12 pages, all for want of the section | Little |
| Seven sections | 18 pages; splitter and spinner have none | Right to left and long text go unshown (**reasoned**) |

## The letter and the paper

**Observed**: [a second probe](../../probes/element-standard-letter.mjs), Chromium 153 under Playwright, `pdftotext`.

| Page | Passages not on paper | Stylesheet and script off |
| --- | --- | --- |
| tabs | 23, other panels | all shown; 53 dead buttons |
| disclosure | 11, closed folds; one a false alarm | 10 not shown |
| table | 0 | all shown; 30 dead buttons |
| menu | 25, closed menus | 25 not shown |
| empty | 0 | all shown; 3 buttons with no native command |

A machine can list what paper loses. It cannot say which loss is right: a closed menu should be absent, a closed fold perhaps not. “Read it as a letter” stays a line in the manual.

## The cost of a browser

**Observed**, three engines, steps only, without launch or queueing: `table-membership` 2 s, `element-empty` 14 s, `element-tabs` 46 s. Today `pnpm test` runs 108 tests in 3 s.

It would need Playwright as a development dependency (18 MB) and its browsers, about 1.2 GB installed; download size **unknown**. Without them `probes/browser.mjs` throws an error naming what is missing (**read**).

**View.** Add the three checks: ids on pages only; `type` on command buttons and on the buttons of tabs, toolbar, menu and table; the disabled link. Keep browsers in a separate command. Rewrite the manual's sentence. A repaired fault coming back would change my mind about browsers.

## What surprised me

- A function test asserts a fault: `keys.test.ts` expects `null` for Enter on an open list with nothing reached, which leaves the list over the button.
- `treeAction` answers `null` at an end, the module reads “not my key”, and the page scrolls. `gridMove`, in the same file, returns the same place instead.
- `nextIndex` takes no modifier keys, so no test could ask it about Alt and an arrow.

## What I could not settle

- How many of the 50 a stand-in document, such as jsdom, would catch.
- Paper in Firefox and WebKit: only Chromium makes a PDF here.
