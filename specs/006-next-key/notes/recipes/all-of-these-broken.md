# All of these, and only these: trying to break it

## The answer

It breaks. The weightiest assumption is that `disabled` is free for the filter to write, so that a wrong guess does too little. An order the server rendered `disabled`, because it must not be chosen, is switched back on when the page loads, and “Select all” then sends it. The filtering idea itself held: in no case was a row that the filter had hidden sent.

## What I saw

All **observed** with [the probe](../../probes/recipe-all-of-these-break.mjs) on the recipe's own page, in Playwright's Chromium 153, Firefox 155 and WebKit 26.6, alike unless said. The control is the page as written: “vranja”, then the header's box, sends 42 and 43.

### Breaks that worked

| The change an author makes | What happened |
| --- | --- |
| One order's box is `disabled`: shipped, or locked | The filter's first run enables it. “Select all” sends 41 42 43 |
| One row has no box: “Shipped” in its place | The script throws at load. The filter stops at that row, so later rows are never filtered. The count stays empty |
| A small table of crates inside a cell | The same failure: `querySelectorAll('tbody tr')` takes the inner row, which has no box |
| Each row gets a “Move to” list offering “Vranja bin” | A search for “vranja” keeps the Champion order, because `textContent` reads the options. The header's box sends all three. It shows, so it can be noticed |
| A “Cancel order” button in the first row | Enter on another row's box presses it. The recipe states the rule, but only for Print and Delete |

The first is the serious one: more is done than was asked, and nothing on the page says so. The [specimen](../../recipes/all-of-these.html) writes `disabled` in the same way (**reasoned** from its source, not run).

**A repair, tried.** Four small changes, in the probe as `repair`: take the body's own `rows`; take the box only from the first cell; leave alone a box the server marks `data-locked`; pass over a row with no box. The locked, boxless and nested pages then behave in all three engines. The price: the server writes one more attribute. The search matching unseen text is not repaired; matching named cells would do it (**reasoned**).

### Breaks that did not work

- A stylesheet giving `tr` a `display` undoes `hidden`. The unmatched rows stay in view, but their boxes are disabled, and too little is sent, as the recipe promises.
- Gathering over two searches, then lifting the filter, sends both. Chromium and Firefox cleared the field on Escape and ran the filter; Playwright's WebKit did not clear it.
- A much longer name changes nothing.
- A tick and Enter before the script runs prints that order.

### Two links

| Said | Found (**read**) |
| --- | --- |
| A form leaves out a disabled box and an unticked one, and `hidden` is no reason | Holds. [The entry list](https://html.spec.whatwg.org/multipage/form-control-infrastructure.html#constructing-the-form-data-set) skips disabled fields and unticked boxes, among others; `hidden` is not named. |
| Roselli reports that a box in the header becomes the name of the column | Holds. [His article](https://adrianroselli.com/2025/07/check-uncheck-all-in-a-table.html) says its name becomes the column header for the boxes below. A reader there could not reproduce it with NVDA and VoiceOver; Roselli answered that it depends on how one moves through the table |

## What surprised me

The line that carries the whole difference between the two meanings is also the line that unlocks a locked order. The recipe's repair for the element speaks of “the enabled box”, yet its own page never has a disabled one that stays so.

## What I could not settle

- Whether `<insufferable-table>` on a page with a locked box behaves: not run.
- A refused Delete that returns the page: the recipe has no server, so what comes back ticked is **unknown**. “The rest can be done next” assumes the ticks set aside survive the send. A new page would not (**reasoned**).
- Installed browsers and screen readers: not tried.
