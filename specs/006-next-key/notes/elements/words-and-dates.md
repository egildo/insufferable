# Words and dates: who speaks

## The answer

Mostly a document, or nobody. That fails twice. At zero results the combobox shows `empty` and announces nothing: a line of code, not a warning. A misspelt `min` or `max` leaves the calendar unbounded: the one good new warning, which can wait for a first user. The manual's sentence is wrong, not the combobox.

| The mistake | Who speaks | Why |
| --- | --- | --- |
| Calendar without `previous`, `next` | Console, as now | Both buttons are nameless, and both are always drawn |
| Combobox without `results` or `empty` | Document | An app may say the count or "nothing matches" itself. A warning would be false |
| `empty` given, nothing matches | The element, in its status line | The author did nothing wrong |
| Icon-only button, menu item or tree row without a label | Document, and the browser's accessibility checker | An unlabelled icon is rightly decoration. The warning would have to work out names |
| A tooltip as the only name | Document (the [tooltip's example](../../../../src/components/tooltip.md) has `aria-label`) | It describes and does not name |
| Tree, table, its boxes, tab list, toolbar, splitter or pane without a name | Document | Some can do without. The splitter borrows its pane's name |
| "2 wyników" | Document | "Liczba wyników: {n}" agrees with every number |
| Western digits on an Arabic page | Nobody | `Intl` gives them too for plain `ar` |
| Hebrew or Arabic name before a count, in a tab | Document (`<bdi>`), or nobody if the kit takes [the count note's](./count.md) one CSS rule | No warning can see it |
| `value="02/11/2026"` on the calendar | Document, later console | It shows this month, nothing chosen |
| `min="2026-11-9"` | The same, sooner | Days that should be refused are open |
| `lang="en_US"` | Console, already | The calendar throws and draws nothing |
| Nonsense given to `dates.js` | Nobody | Neither tool imports it |
| "Today" by `toISOString().slice(0, 10)` | Document | `Temporal` says it rightly |

## What I saw

**Observed** by [the probe](../../probes/element-words-and-dates.mjs): Playwright's Chromium 153, Firefox 155, WebKit 26.6. Names are the engine's own in Chromium, Playwright's reckoning elsewhere.

- With every word, all eleven modules leave the console empty. With none, only the calendar warns, and the names concerned are empty.
- At 0, 1, 2, 5 and 22 both phrases read right at all but 0, where the status line is empty. `empty` is a `presentation` item in the list, outside any live region.
- **Read.** WCAG's [status messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html) names "No results returned" as one. **Reasoned:** nothing speaks ours.
- `Intl.NumberFormat` gives Arabic-Indic figures only for tags such as `ar-EG`. It is one line beside the lookup of `lang`, but a malformed tag would then throw at each letter.
- A count after "חבוש" or "سفرجل" is misplaced only in a tab, not a button, tree row or `summary`. `<bdi>` mends it.
- The calendar checks `value`, `month`, `min` and `max` before using them. `addMonths('x', 1)` itself returns `0NaN-NaN`.
- A native date field also ignores a bad `min` silently. For a bad `value`, only Chromium warns.
- At 00:30 in Rome the `toISOString` slice is yesterday. `Temporal` gives the right tomorrow, and refuses 30 February.
- `Temporal` is in all three engines. **Read:** MDN's data gives Safari [27.3](https://github.com/mdn/browser-compat-data/blob/main/javascript/builtins/Temporal.json), released 14 December 2026, so older Safari lacks it.
- **Read:** neither tool imports `dates.js` or `color.js`, built copies aside. Tabularius writes the slice into a file's comment (`src/remote.ts`), harmlessly.

## What surprised me

- **The combobox counts the app's own lines.** Tabularius puts "Reading the record…" in as a disabled option. Imitating it, Chromium and WebKit announce "1 results", Firefox nothing. Its error and "first N of M" lines are options too.
- The calendar's warning can be false: it fires when the words are set just after the element is appended.
- The combobox's list has no name even with every word, and ARIA 1.2 requires one of a [listbox](https://www.w3.org/TR/wai-aria-1.2/#listbox).

The manual could say: "The calendar warns once if its buttons have no names. The other elements say nothing: check your names in the browser's accessibility panel."

## What I could not settle

- What a screen reader says at zero, or of a list closing.
- No translator has read the Polish. The Arabic phrase is a placeholder.
- Which Safari the author's readers have.
