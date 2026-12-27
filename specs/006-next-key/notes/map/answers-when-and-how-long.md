# When and how long

## The answer

Native HTML takes the known date, two dates, a local clock time and, in words, a duration; the app owes their order, zone and unit. Which Saturday is free is answered by neither: the calendar shows weekdays, not what is free. Typing serves someone who holds the date, a month someone who finds it by its neighbours. The calendar's job is narrower than its document says: choosing a day, within bounds, by its place in the week.

## What I saw

Playwright's Chromium 153, Firefox 155, WebKit 26.6 ([probe](../../probes/answers-when-and-how-long.mjs)).

**Picked on the 12th of November**

- observed: a partial date or 31 February is value `""` with `badInput`, no `change`, and empty under `novalidate`. Beyond `max` keeps the value. 29 February 2028 is kept, 2027 dropped.
- observed: Chromium takes a year typed `20` as `0020` and submits it without `min`, firing `change` on the way. Firefox does not.
- observed: context locale `it-IT` changed no order.
- unknown: typing in WebKit left the value empty.
- observed: three fields submit 31, 2 and an empty year. reasoned: the app owes all checking.
- read: GOV.UK asks [known dates](https://design-system.service.gov.uk/patterns/dates/) as typed fields.

**Which Saturday is free**

- observed: without script the calendar is empty. A hand-written table of `time` elements gives each Saturday and "Free" or "Taken".
- observed: I found no specimen or study needing a marked day: **hypothetical**.
- observed: arrows and Page keys cross months with focus; 31 October plus a month is 30 November. `max` clamps.
- observed: **the tab stop does not follow the arrows.** Arrow to the 19th, Tab out and back: focus returns to the 12th, against [the document](../../../../src/components/calendar.md).
- observed: an unavailable day still sends `--select`; the app must refuse it too.
- observed: Enter on "Next month" moves focus off the button to a day.
- observed: refused `--show` keeps the focused day, and arrows go on from it. If the app then writes only `value`, focus jumps there.
- observed: a 300 ms answer lands well, unless the person arrowed meanwhile: focus then jumps to today, in December.
- observed: Shift+Page Down writes `month` without a command. The owning app's next render snaps back a year.
- observed: each render replaces the heading, so a new live region. read: regions [should exist before content changes](https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Guides/Live_regions). unknown: what is heard; no screen reader was run.
- observed: weeks start `en-US` Sunday, `en-GB` Monday, `ar-EG` Saturday.

**From the 3rd to the 9th**

- observed: moving From past To underflows To. Chromium and WebKit mark `:user-invalid` at Save, Firefox at once.
- reasoned: a drawn range adds the nights between, not validity.

**Tuesday at three, for the grower elsewhere**

- observed: `datetime-local` submits Rome's skipped 28 March 2027 02:30 as valid, and the repeated 31 October one. read: it has [no time zone](https://html.spec.whatwg.org/multipage/input.html#local-date-and-time-state-(type=datetime-local)). The app must write whose clock.
- observed: `time`, `min` 22:00, `max` 02:00, accepts 23:00 and 01:00, not noon.
- observed: `month` and `week` are fields only in Chromium. `Temporal`, `DurationFormat`, `RelativeTimeFormat` exist in all three.

**Forty minutes, twelve gone**

- observed: `time datetime="PT40M"` exposes only its words; `progress` and `meter` name and value; `output` is a polite `status`.
- reasoned: an `output` rewritten each second would be announced; the others, and `role="timer"`, would not.
- observed: `type=time` shows 00:40 as "12:40 AM". reasoned: enter a number with a written unit; text needs parsing.
- reasoned: no markup marks an estimate. Words must: "about 40 minutes".

**The composed picker**

- observed: ten script lines. A script-written value fires no `input` or `change`; the app dispatches them.
- observed: opening leaves focus on the button; choosing, or Escape from a day, returns it.
- observed: Chromium and Firefox show two picker buttons. With `max` past, the tab stop is an unavailable day.
- observed: I found no such specimen: a missing example.
- reasoned: it added a month in the page's language and week start, not better entry. For wrapping the field: one owner of sync and bounds. Against: the native field has a picker.

**Scheduling grid:** owes hour placement, overlaps, its own keyboard and zones; out of scope.

## What surprised me

The half-typed year, the stale tab stop, the lost "Next month". Refusing `--show` kept focus.

## What I could not settle

What is heard from the heading; installed Safari and phones; whether anyone needs marked days.
