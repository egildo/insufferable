# Calendar

A month of days, one of them chosen: `<insufferable-calendar>`. The date picker grid of the Authoring Practices (https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/examples/datepicker-dialog/), drawn inline.

```html
<insufferable-calendar value="2026-11-02" previous="Previous month" next="Next month"></insufferable-calendar>
```

- **To pick a date in a form, use `<input type="date">`:** the platform draws and keeps it. The calendar is for a month that is on the page, to look at and to choose from; with a popover, an app composes a date picker from the two.
- **The element draws it.** A heading with the month's name between two buttons, and a table of the weeks under the weekdays, a day to a cell, a button in each. Without script there is nothing to see, since the markup is the element's own, as the combobox's list is.
- **Attributes in.** `value` is the chosen date, `YYYY-MM-DD`; `month` is the month shown, `YYYY-MM`, the value's when it is not set and today's when there is no value; `min` and `max` bound the days that can be chosen, a day outside them being `aria-disabled`; `firstday` is the first day of the week, 1 Monday to 7 Sunday, the language's when it is not set. The language is the nearest `lang`: the month, the weekdays and the numerals are written in it by `Intl`, and the weeks follow its week info.
- **The words are the app's.** `previous` and `next` name the two buttons; the element ships none, and warns once in the console when they are missing.
- **Commands out.** A day sends `--select`, with its date in its `value`; the two buttons send `--show`, with the month they lead to, `YYYY-MM`. Unless the app cancels the command, the element writes `value`, or `month`. An app that owns the state cancels and writes the attributes itself; the element draws again.
- **The keyboard** follows the Authoring Practices: the arrows move a day or a week (Left and Right follow the reading direction), Home and End go to the week's ends, Page Up and Page Down a month, with Shift a year; Enter and Space choose. Only the focused day is in the tab order. A move into the neighbouring month goes through `--show` as the button's click does, so an app that owns the month hears it; a move by a year writes `month` itself. The rules are pure functions in `dates.ts`, tested.
- **It writes:** `role="grid"` on the table and `aria-labelledby` naming the heading, `aria-selected` on each cell, `aria-current="date"` on today, the weekday's full name as `abbr` on its heading, and a full date as each day's `aria-label`, so a screen reader says the weekday and the month, not a bare number. The heading is a polite live region, so a change of month is announced.
- **The look.** A day is a button the size of a control: the fill under the pointer, the accent for the chosen day, a ring in the accent for today, a quiet colour for a day out of range. The table's own cell rules, the line under a row and the padding, are taken off inside it.
- **Not built:** a range, several chosen days, a week number, a day that carries something (a dot, a count), a year and a month list to jump by, other calendars than the Gregorian (`Intl` writes them, but the grid is Gregorian's), and a day outside the month drawn dimmed in the first and last week.
