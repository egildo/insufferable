# Calendar

## The answer

The first four faults have one cure, [a patch](./calendar.patch) of 27 added and 5 removed lines, about twenty of them code, which broke nothing on the list to keep. The year is a fifth, 7 and 5 more.

One fault is worse than phase 1 said. Press Enter twice on Next month and the second press **chooses a date**.

## What I saw

Observed lines come from [the probe](../../probes/element-calendar.mjs), in Playwright's Chromium 153, Firefox 155 and WebKit 26.6, alike in all.

**As shipped**

- observed: arrow 12th to 19th, Tab out, Shift+Tab: focus is on the 12th.
- observed: Enter twice on Next month moves one month, to December, then chooses the 27th (today, on the day of the run). Space fails too. Past `max`, focus leaves the button for the unavailable 27th.
- observed: unavailable days and month buttons still send their commands.
- observed: the `h2` is a new node after each change of month. unknown: what is heard.
- observed: an app cancels every `--show` and writes `month` from its own state. After Shift+Page Down the element shows November 2027 and the app holds 2026. The next Page Down sends December 2027, which the app takes, and an arrow finds them agreed. An app that refuses every month still gets 2027.
- observed: focus was on the 12th, the page writes `value` the 19th: the tab stop stays on the 12th, patched too.

**The cures, each tried alone**

| Cure | Lines | Mends | Risk or price |
| --- | --- | --- | --- |
| Tab stop moves when a day takes focus | +3 −1 | Tab back | none seen |
| Give focus back to the month button | +4 −1 | Enter and Space twice, past `max` | heading still replaced |
| Keep the heading, copy onto it | +21 −2 | the same, and the live region | a second way of drawing; its list of attributes must follow the button's |
| No command when unavailable | +3 −2 | both stray commands | an app that explained a refusal by hearing the command must hear `click` |
| One sentence instead | 0 | nothing; it warns | every app writes the check |
| Year through `--show` | +7 −5 | Shift+Page | below |

- observed: without `command`, day and button are still named unavailable (accessibility snapshot), and `commandfor` alone sends nothing.
- observed: arrows stop at `min` and `max`, patched or not, so they never reached an unavailable day.
- **The year.** The smallest form lends the month button on that side the target month as its `value`, sends `--show`, and restores it. This fits [the manual](../../../../manual.md)'s command: a name and a source. reasoned: an app that moves one step by *which* button was pressed, not by `value`, would move a month. So would one that reads `value` late.

observed: all that had to stay still holds.

The [recipe probe](../../probes/recipe-the-day-month.mjs) passes but for one expectation, "the calendar did send it", which asserts the fault the patch removes. [The recipe](../../recipes/the-day.md)'s sentence and check about it would go.

## The document

observed: a date field written inside the element shows until the script arrives, then is gone.

In `calendar.md`, by heading:

- **The element draws it.** Untrue: "Without script there is nothing to see". `calendar.ts` repeats it.
- **Attributes in.** Silent: an unavailable day still sends its command, and can hold the tab stop.
- **Commands out.** Silent: so does an unavailable month button.
- **The keyboard.** Untrue: "Only the focused day is in the tab order". Silent: no app can refuse a year; a written `value` does not move the tab stop; a month button throws focus to a day.
- **It writes.** Unproven, since the region is replaced: that the change of month "is announced".

**Which composition.** The recipe's month beside the field. reasoned: both need the same joining script; the manual's popover adds a line to close it, a button and a wrapper. observed: without script, beside leaves the field and the sentence; the popover also leaves a button that opens onto no month.

## What surprised me

Keeping the heading costs 21 lines against 4, and buys only the live region, whose benefit nobody has heard.

## What I could not settle

What a screen reader says at a change of month or a refocused button. Installed Safari. Whether any app explains a refused press.
