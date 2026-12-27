# Chosen records that are not in view

## The answer

The header's box takes every enabled box in the table's bodies, seen or not. It cannot take a row that is not in the document, and nothing in it or in the form knows that such rows exist. So someone with 1,000 rows loaded who hides all but 12, presses "all" and then Delete sends all 1,000. Only the app can know which set was meant.

## What I saw

Probe: [working-chosen-records.mjs](../../probes/working-chosen-records.mjs). The control agreed. **Observed** in Playwright's Chromium 153, Firefox 155 and WebKit 26.6 unless marked.

**Filter, then all** (six rows, two checked, three filtered, one of them checked):

| Rows filtered by | Header before | After one press, checked | Header after |
|---|---|---|---|
| `hidden` or a stylesheet rule | mixed | all six, hidden included | checked |
| removal from the document | mixed | the three present | checked |

A second press unchecks hidden ones. A removed checked row returns checked. With both checked rows hidden, the header shows mixed over a view with nothing checked.

**What is sent.** Checked boxes in hidden rows are sent; disabled and removed ones are not, with or without the kit. But before the script a sort button in a form is a submit button: pressing it sends the form, and Enter on a row's box sends it without `print`. With the kit, `command` stops it being one ([HTML](https://html.spec.whatwg.org/multipage/form-elements.html#the-button-element), **read**); Enter then sends `print` in Chromium and WebKit and nothing in Firefox, which sends once the sort button is gone.

**A page of a longer list.** Sorting page 1 of 1,000 writes `aria-sort="ascending"` over 20 rows running 16 to 943; the list runs 0 to 999. Append 20 rows and the attribute stays, now false; the header's box turns from checked to mixed. So `aria-sort` speaks only of rows present (**reasoned**). [APG](https://www.w3.org/WAI/ARIA/apg/practices/grid-and-table-properties/) offers `aria-rowcount` and `aria-rowindex` for absent rows; neither concerns selection.

**Drawn or not.** Chromium only for times, in milliseconds, median of 3, headless on an M1 Max under load from other work. Each figure ends after a frame, so below about 20 means "not measurable".

| Rows | Table | Load | Select all | One box | Grid arrow |
|---|---|---|---|---|---|
| 500 | plain / kit / grid | 47 / 74 / 76 | under 20 / 35 / 22 | under 20 | 17 |
| 1,000 | plain / kit / grid | 78 / 94 / 113 | under 20 / 64 / 55 | under 25 | 17 |
| 5,000 | plain / kit / grid | 377 / 417 / 513 | under 20 / 731 / 736 | 20 / 36 / 43 | 24 |

Plain has no script, so its "all" checks one box. Later runs agreed, but grid load at 5,000 reached 650. Only Select all at 5,000 hurts; which part costs the time is **unknown**.

`content-visibility: auto` on rows gained nothing. A far row was still drawn with it on `tr`, `tbody` or `table` in all three; on `td`, only Chromium skipped it. The specification [excludes table boxes](https://drafts.csswg.org/css-contain-2/#containment-size) (**read**). `hidden="until-found"` on a row left it fully visible in all three.

## What is lost when rows are drawn on scroll

Find, print and select-and-copy reach only drawn rows (**reasoned**; AG Grid [stops virtualising to print](https://www.ag-grid.com/javascript-data-grid/printing/), **read**). The count needs `aria-rowcount`, and VoiceOver is [reported to keep a stale one](https://bugs.webkit.org/show_bug.cgi?id=236865) (**read**).

## Export

All **reasoned**:

- **Select and copy, or print:** what is drawn, not what the app holds.
- **A link with `download`:** the server makes the whole file, but a link carries no checked boxes; a submit button does.
- **A file made in the page:** only what the page holds.

The kit can add nothing.

## Who could tell the person

"All" may mean rows shown, boxes in the document, this page, records matching the filter, or the whole list. The header's box reports only boxes in the document. A form sends those, plus what the app adds in another control. Only the app knows filter, page and total, so only its words (a count, a button's label) can say which holds.

## What surprised me

Neither named surprise happened. The sharper failures are the form's.

## What I could not settle

- Why Firefox sends nothing on Enter. **Reasoned:** it takes the command button as default. A test outside Playwright would settle it.
- Times in Firefox, WebKit, a phone, or with a screen reader on.
- What copy and print do with hidden rows; not run.
