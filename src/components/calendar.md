# Calendar

A month of days, one of them chosen: `<insufferable-calendar>`, for a month that stays in sight, to look at and to choose from, on its own or [beside a date field](#beside-a-date-field). The date picker grid of the Authoring Practices (https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/examples/datepicker-dialog/), drawn inline.

**When not.** To pick a date in a form, use `<input type="date">`: the platform draws and keeps it, and its own picker shows a month. A month that must stay in sight goes beside that field, not in its place. For a free day among a dozen or so, list them as [radio buttons](./choice.md), each saying whether it is free.

In plain HTML, with what was tried: [picking a day](https://codeberg.org/egildo/insufferable/src/branch/main/docs/recipes/picking-a-day.md).

```html
<insufferable-calendar value="2026-11-02" previous="Previous month" next="Next month"></insufferable-calendar>
```

- **The element draws it.** A heading with the month's name between two buttons, and a table of the weeks under the weekdays, a day to a cell, a button in each. What an app writes inside is seen until the script arrives, and is then replaced: write a sentence there, and keep a field outside.
- **Attributes in.** `value` is the chosen date, `YYYY-MM-DD`; `month` is the month shown, `YYYY-MM`, the value's when it is not set and today's when there is no value; `min` and `max` bound the days that can be chosen, a day outside them being `aria-disabled`; `firstday` is the first day of the week, 1 Monday to 7 Sunday, the language's when it is not set. The language is the nearest `lang`: the month, the weekdays and the numerals are written in it by `Intl`, and the weeks follow its week info.
- **The words are the app's.** `previous` and `next` name the two buttons; the element ships none, and warns once in the console when they are missing.
- **Commands out.** A day sends `--select`, with its date in its `value`; the two buttons send `--show`, with the month they lead to, `YYYY-MM`. A day out of range and a month button that leads nowhere send theirs too, and the element ignores them: an app that listens looks at `source.ariaDisabled` first. Unless the app cancels the command, the element writes `value`, or `month`. An app that owns the state cancels and writes the attributes itself; the element draws again.
- **The keyboard** follows the Authoring Practices: the arrows move a day or a week (Left and Right follow the reading direction), Home and End go to the week's ends, Page Up and Page Down a month, with Shift a year; Enter and Space choose. One day is in the tab order, the one the focus last reached. A month button keeps the focus when it is pressed. A move into the neighbouring month goes through `--show` as the button's click does, so an app that owns the month hears it; a move by a year writes `month` itself, and no app can refuse it. Once a day has had the focus, a `value` that the page writes moves the mark, and not the tab stop. The rules are pure functions in `dates.ts`, tested.
- **It writes:** `role="grid"` on the table and `aria-labelledby` naming the heading, whose `id` is `ins-calendar-title-` and a number, kept from month to month, `aria-selected` on each cell, `aria-current="date"` on today, the weekday's full name as `abbr` on its heading, and a full date as each day's `aria-label`, so a screen reader says the weekday and the month, not a bare number. The heading is a polite live region, so that a change of month can be announced; no screen reader has been heard.
- **The look.** A day is a button the size of a control: the fill under the pointer, the accent for the chosen day, a fine ring in the accent for today (`border.1`, 1 px), a quiet colour for a day out of range. The three marks of a day do not share a stroke: today is the border, the chosen day the fill, and focus the outline, `ring.width` (2 px) in `ring.color`, on the day's edge, `ring.edge` (0 px): the rows touch, so a ring outside would reach into the days above and below, and the day in focus is drawn above its neighbours so that none of them covers it. On the chosen day, where a ring of the accent would be lost against the fill, the ring is in the colour of the text, `color.onAccent`, and lies inside the fill. A chosen day that is also today keeps its ring, which the fill covers to the edge, and gains a second inside the fill, in the colour of the text on it, `border.1` thick, so both are seen; the fill is not made smaller to leave a gap. Where colours are forced and no fill is drawn, only the marked days have a box: today a fine one, the chosen day one twice as thick, and a day that is both two fine ones. All three on one day read as a fill and two rings inside it, the focus and then today, which moves further in to make room. The table's own cell rules, the line under a row and the padding, are taken off inside it.
- **Not built:** a range, several chosen days, a week number, a day that carries something (a dot, a count), a year and a month list to jump by, other calendars than the Gregorian (`Intl` writes them, but the grid is Gregorian's), and a day outside the month drawn dimmed in the first and last week: the cells before the first and after the last day of the month are empty, so a day of another month is not on the grid to be mistaken for one of this.

## Beside a date field

The field holds the answer and goes with the form. The page joins the two, and an app that saves on `change` saves here too, since writing the field from a script sends none. A `reset` of the form empties the field and leaves the month as it was: a page with a reset button follows that too.

```html
<form>
  <p><label>Pick on <input type="date" name="on" id="on" min="2026-11-01" max="2026-12-31" required></label></p>
  <insufferable-calendar id="month" month="2026-11" min="2026-11-01" max="2026-12-31" previous="Previous month" next="Next month">
    <p>Type the date in the field above.</p>
  </insufferable-calendar>
</form>

<script type="module">
  const on = document.getElementById('on'), month = document.getElementById('month')
  const follow = () => {
    const day = on.validity.valid ? on.value : ''
    month.setAttribute('value', day)
    if (day) month.setAttribute('month', day.slice(0, 7))
  }
  follow()
  addEventListener('pageshow', follow) // Chromium gives a date back only now
  on.addEventListener('change', follow)
  month.addEventListener('command', ({ command, source }) => {
    if (command === '--select' && source.ariaDisabled !== 'true') on.value = source.value
  })
</script>
```
