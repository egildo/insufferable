# One button in each row: a menu for each, or one for the table

## The answer

A menu for each row is named and tied to its record with no memory in the app. One shared menu opens in the right place and can act on the right row, but the shipped kit gives it the first row's name and reports every row's button expanded. In a grid, both move a row on Down and open the menu of the row left; one early return in `menu.ts` repairs that.

## The least that works

Same button for both: `<button commandfor="…" command="toggle-popover" aria-label="More for Vranja">More</button>`.

A menu for each row, inside the button's cell. The record is wherever the item is.

```html
<insufferable-menu id="m-vranja" popover><button commandfor="fruit" command="--copy">Copy</button></insufferable-menu>
<script type="module">fruit.addEventListener('command', (e) => { if (e.command === '--copy') copy(e.source.closest('tr')) })</script>
```

One menu for the table, outside it, and every button says `commandfor="m"`. The app remembers the row.

```html
<insufferable-menu id="m" popover><button commandfor="fruit" command="--copy">Copy</button></insufferable-menu>
<script type="module">
  let row
  m.addEventListener('toggle', (e) => { if (e.newState === 'open') row = e.source.closest('tr') })
  fruit.addEventListener('command', (e) => { if (e.command === '--copy') copy(row) })
</script>
```

## What I saw

All **observed** unless marked, in Chromium 153, Firefox 155 and WebKit 26.6 under Playwright ([probe](../../probes/recipe-what-else-button-in-a-row.mjs)).

| | Menu per row | Shared menu |
| --- | --- | --- |
| Name, opened from Vranja | More for Vranja | More for Champion (the first row) |
| Place and record, by click, Enter, Down | under its button; Vranja | the same |
| Buttons reported expanded (Chromium's tree) | the one | all of them |
| Press a row above while open | moves in one press | depends, see below |
| Rows removed and added | works | works; the name follows the first button |
| Elements for 200 rows of four items | 1800 | 805 |

- `#opener` is the first element whose `commandfor` names the menu, hence the name. If the buttons have no `id`, a row put at the top leaves two with `m-opener`.
- After Escape, Tab or a choice, both behave alike: Chromium and Firefox return to Vranja's button; WebKit, after a click, to `body`.
- The shared menu moves in one press only by accident: `#onFocusout` closes it when focus reaches any button but the first, and the click reopens it. The first row's button only closes it. WebKit always needs two presses.
- All three engines give `source` on `toggle`, `beforetoggle` and `command`; Down sends no `command`. Without `source`, capturing `click` and `keydown` on the table also found the row.
- The app can rename the shared menu in a `toggle` listener added after the element: `m.setAttribute('aria-labelledby', e.source.id)`. The buttons still all report expanded. **Unknown**: whether the old name was already announced.
- **Grid, as shipped:** Down and Up move the focus and also open the menu of the row left. After Escape the focus is one row further on ([second probe](../../probes/recipe-what-else-grid-down.mjs)). A vertical toolbar opens on Down too.
- **With `if (event.defaultPrevented) return` in `#onOpenerKeydown`:** in both, Down only moves; Enter and Space still open. Down on a menu button outside them still opens.
- **Without `menu.js`:** both open under the button, unnamed, and stay open after a choice. Only the position tells which record.
- **Load:** importing `menu.js` over 200 menus took about 8 to 10 ms, against 3 to 4 for one (Chromium, Firefox). The difference is small.

## What a name should hold

| Button | Button's name | Menu's name |
| --- | --- | --- |
| "More" | More | More |
| `aria-label="More for Vranja"` | More for Vranja | More for Vranja |
| `aria-labelledby` naming itself and the row header | More Vranja | **More** |

The third menu loses the row, probably because the name calculation does not follow a second `aria-labelledby` (**reasoned**).

**Read:** [Label in Name](https://www.w3.org/WAI/WCAG22/Understanding/label-in-name.html) wants the visible words in the name, best at the start; "More for Vranja" does both. [Headings and Labels](https://www.w3.org/WAI/WCAG22/Understanding/headings-and-labels.html) asks that labels be descriptive; I found nothing there on a repeated "More".

## What it costs

- **Menu per row:** the author writes a menu and an `id` in every row.
- **Shared menu:** the author writes less and keeps a variable. A screen reader user pays for the wrong name and the false "expanded" unless repaired. Items that differ by record must be set at each opening (**reasoned**).

## What surprised me

- No rename touches the expanded state on every button.
- The brief's `aria-labelledby` with the row header names the button well and the menu badly.

## What I could not settle

- What installed Safari and real screen readers announce.
- Touch: every press here was a mouse.
