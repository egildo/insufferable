# Sorting: the mark, the key, the order, the type

## The answer

Tell capability from order: the example we cite leaves a plain outlined button. No key rule is clean, the order check is affordable but guesses, and the element can write `type="button"` late.

**Observed** means Playwright's Chromium 153, Firefox 155 and WebKit 26.6.

## What I saw

### Can sort, and is sorted

- **Read:** the [example](https://www.w3.org/WAI/ARIA/apg/patterns/table/examples/sortable-table/) removes `aria-sort` from the heading no longer sorted. [ARIA 1.2](https://www.w3.org/TR/wai-aria-1.2/#aria-sort): authors *should* use one heading at a time; `none` is the default.
- **Observed** ([probe](../../probes/element-table-sort-mark.mjs)): on the shipped kit, an app that cancels `--sort` and removes leaves the other heading bordered and unmarked. It keeps `command`, so the next press reaches the app; uncancelled, it does nothing. Markup written the example's way is never wired.

| Choice | Price |
|---|---|
| Leave | One sentence: write `none`, never remove. The *should* stays unmet |
| Only `command="--sort"` makes a sort heading | Every sort button in every page needs it; markup with only `none` is dead. A heading with the app's own command loses the sort look |
| Either `aria-sort` or `command="--sort"` | No page changes, and removal is harmless once the element has written the command. The example's markup still needs the command |

Both copies work. `:where()` keeps the selector from outweighing the arrows (**reasoned**). Lines for the third:

```
table.ts  #headers   'thead th[aria-sort], thead th:has(> button[command="--sort"])'
table.ts  #onCommand source.closest<HTMLTableCellElement>('th');  if (!header || !this.#headers.includes(header)) return;
table.css 62         & th:is([aria-sort], :where(:has(> button[command="--sort"]))) > button
table.css 81         & th.numeric:is([aria-sort], :where(:has(> button[command="--sort"]))) > button
button.css 20        th:is([aria-sort], :where(:has(> button[command="--sort"])))   (replaces th[aria-sort])
```

To stop writing `none` too, remove it only from headings whose button says `--sort`.

Coupled: comments in `table.ts`, `table.css`, `button.css`; `table.md` (Writes, Reads, Default); `button.md`; `specs.md` commands; `commands.ts` (if `none` goes); `dev/table.html` definition; the recipe's "In another order". No token path. The second choice adds `command` to every example, also in `dev/index.html`.

### Which fact is the cell's

**Observed** ([probe](../../probes/element-table-sort-key.mjs)). a: shipped. The typed value only when: b, the cell's only element; c, no text before it; d, no letter or digit before it. "no": not what a person expects.

| Cell | a | b | c | d |
|---|---|---|---|---|
| name alone (control); data alone; time alone; empty; dash | yes | yes | yes | yes |
| name, `br`, time | no | yes | yes | yes |
| bare name, then time | no | no | yes | yes |
| count after a name | no | no | yes | yes |
| name, nested table with data | no | yes | yes | yes |
| data, unit in `small` | yes | no | yes | yes |
| `€ ` data | yes | yes | no | yes |
| `CHF ` data | yes | yes | no | no |
| data in `b` or link; time in link; icon, time | yes | no | yes | yes |
| `●` in a span, data | yes | no | no | yes |
| word "Late", time | yes | no | no | no |
| empty data beside a field | yes | no | yes | yes |
| field alone | no | no | no | no |

d is the best repair, and still sorts `CHF 1,200` before `CHF 900`. Its lines, in `keyOf`:

```ts
let typed = cell?.querySelector('data[value], time[datetime]');
if (typed) {
  const before = document.createRange();
  before.setStart(cell!, 0);
  before.setEndBefore(typed);
  if (/[\p{L}\p{N}]/u.test(before.toString())) typed = null;
}
```

Leaving it costs a sentence in `table.md`: the first `data` or `time` counts; put a `data` round what should. d also changes the `table.ts` comment, `table.md` and the recipe.

### Is it still in order

**Observed** ([probe](../../probes/element-table-sort-still.mjs), patch and all cases). The copy remembers its mark, compares rows after each change, and writes `none`. Right for a row added in or out of place, a changed value, a hand move. About 25 lines: `#by` (the comparison), `#check`, watching `value`, `datetime`, `aria-sort` and text, `takeRecords()` after its own write. One check at 1,000 rows: 0.4–4.5 ms.

Where it fails:

- **Silent:** a server-sorted page; an app that cancels `--sort`; typing in a field.
- **Wrong:** `none` for a row the app placed by its own rule, a hidden row out of place (mendable), or a detail row.
- **One-way:** moving the row back does not restore the mark.

A column of fields moves nothing and is marked sorted.

### A button that does not send

**Observed** ([probe](../../probes/element-table-sort-button.mjs)), script before the markup, with the page, 2 s late, and after an earlier Enter:

```ts
aim(button, this.id);
if (!button.hasAttribute('type')) button.type = 'button';   // new, in #sync
```

Enter then saves in all three and a click sorts. Shipped, Firefox does not save and the click is dead everywhere. A written `type="submit"` and `name` are left alone. A press before the script still sends the form. Coupled: `table.md` (Writes).

## What surprised me

- `command="--sort"` in the markup, with no `commandfor` and no script, already stops the press sending the form, and Enter saves.
- A named button with no `type` (a server sort before the script) is dead after it today; with the line it sorts on the page.
- Watching `aria-sort` lets an app claim the mark by writing the same word.

## What I could not settle

- **Unknown:** what screen readers say for `none` against nothing.
- **Unknown:** installed Safari and Firefox.
- **Reasoned, not run:** other elements that give a button a command have the same trap and cure.
