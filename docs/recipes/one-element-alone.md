# One element alone

*I build another design system, and want only your tabs, menu, tree, combobox or sortable table.*

**Take the element's script and the small files it imports, write its markup, and add a few lines of CSS of your own.** No stylesheet of insufferable is needed, but without one some things cannot be seen.

## What to take

Every element needs the same layout, which is that of the package's `dist` folder:

| Element | Its script, in `components/` | Beside that folder | Its page |
| --- | --- | --- | --- |
| Tabs | `tabs.js` | `commands.js`, `elements.js`, `keys.js` | [tabs](../../src/components/tabs.md) |
| Menu | `menu.js` | `elements.js`, `keys.js` | [menu](../../src/components/menu.md) |
| Tree | `tree.js` | `commands.js`, `elements.js`, `keys.js` | [tree](../../src/components/tree.md) |
| Combobox | `combobox.js` | `elements.js`, `keys.js` | [combobox](../../src/components/combobox.md) |
| Sortable table | `table.js` | `commands.js`, `elements.js`, `keys.js` | [table](../../src/components/table.md) |

Load the one script as a module, and it imports the rest: `<script type="module" src="/vendor/components/tabs.js"></script>`.

- **From npm,** the files are in `node_modules/insufferable/dist/`. With a bundler, `import 'insufferable/components/tabs.js'`.
- **Mind the version.** These pages were tried on the next release. The last one, 0.5.5, is older (its table has no `grid`), and the [changelog](../../CHANGELOG.md) says what has changed since.
- **Copy the [licence](../../LICENSE) with the files.** It is MIT: its notice goes in every copy.
- **The names are `insufferable-tabs` and so on.** To rename one, change the name at the end of its script, and in your markup and CSS.
- **Tabs, menu, tree and sorting need [Invoker Commands](https://developer.mozilla.org/en-US/docs/Web/API/Invoker_Commands_API),** the `command` events of buttons, which browsers have had since December 2025.

Each piece below goes in a page with its `doctype`, `lang`, `charset` and `viewport`.

## Tabs

```html
<insufferable-tabs aria-label="Batch">
  <button type="button" aria-controls="details">Details</button>
  <button type="button" aria-controls="history">History</button>
</insufferable-tabs>
<div id="details">Three jars.</div>
<div id="history">Made on 2 September.</div>
```

**With the script alone:** the roles, one Tab stop, the arrows, and one panel at a time. **Missing:** nothing shows which tab is chosen.

```css
[role=tab][aria-selected=true] { font-weight: bold; border-block-end: 3px solid }
```

If your CSS gives the panels a `display`, keep `[hidden]` at `display: none`.

## Menu

```html
<button type="button" commandfor="quince" command="toggle-popover">Actions</button>
<insufferable-menu id="quince" popover>
  <button type="button">Duplicate</button>
  <button type="button">Mark as paid</button>
  <button type="button" aria-disabled="true">Send a reminder (no address)</button>
</insufferable-menu>
```

**With the script alone:** it opens, the arrows walk, a choice closes it, and the focus returns to the button. **Missing:** it opens in the middle of the window, far from its button.

```css
@supports (position-area: block-end) {
  insufferable-menu { inset: auto; margin: 0; position-area: block-end span-inline-end; position-try-fallbacks: flip-block, flip-inline, flip-block flip-inline }
}
insufferable-menu:popover-open { display: grid }
insufferable-menu [aria-disabled=true] { color: GrayText }
```

## Tree

```html
<insufferable-tree aria-label="Folders">
  <ul>
    <li><span>Drafts</span></li>
    <li aria-expanded="false">
      <span>Jam</span>
      <ul>
        <li><span>Quince</span></li>
      </ul>
    </li>
  </ul>
</insufferable-tree>
```

**With the script alone:** the roles, the arrows, Enter and type-ahead. **Missing:** a closed branch stays in view, nothing shows what is chosen, and a pointer cannot open a branch. The script takes a click for “open” only on the room that `::before` takes at the start of a line.

```css
insufferable-tree ul { list-style: none; padding-inline-start: 1em }
insufferable-tree [aria-expanded=false] > ul { display: none }
insufferable-tree li > span { display: block; cursor: default }
insufferable-tree li > span::before { content: ''; display: inline-block; inline-size: 1.5em }
insufferable-tree [aria-expanded=false] > span::before { content: '▸' / '' }
insufferable-tree [aria-expanded=true] > span::before { content: '▾' / '' }
insufferable-tree [aria-selected=true] > span { font-weight: bold; text-decoration: underline }
insufferable-tree li:focus { outline: none }
insufferable-tree li:focus-visible > span { outline: 2px solid }
```

Keep the row's `span`. Right to left, turn the closed mark round.

## Combobox

```html
<insufferable-combobox results="Results: {n}" empty="No match">
  <label>Variety <input list="varieties" name="variety"></label>
  <datalist id="varieties">
    <option value="Champion">
    <option value="Vranja">
  </datalist>
</insufferable-combobox>
```

`results` and `empty` are your words, for the count that is announced and for a list with nothing in it.

**With the script alone:** the list narrows as you type, and the keys work. **Missing:** the list opens in the middle of the window, the option a key has reached has no mark, and the count shows on the page.

```css
@supports (position-area: block-end) {
  insufferable-combobox [role=listbox] { inset: auto; margin: 0; min-inline-size: anchor-size(inline); position-area: block-end span-inline-end; position-try-fallbacks: flip-block }
}
insufferable-combobox [role=listbox] { box-sizing: border-box; max-block-size: 15em; overflow-y: auto; padding: 0; list-style: none }
insufferable-combobox [role=listbox]:empty { visibility: hidden }
insufferable-combobox [aria-selected=true] { background: Highlight; color: HighlightText }
insufferable-combobox [aria-disabled=true] { color: GrayText }
insufferable-combobox [role=status] { position: fixed; top: 0; left: 0; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%) }
```

## Sortable table

```html
<insufferable-table>
  <table>
    <caption>Jars in store</caption>
    <thead>
      <tr>
        <th scope="col"><input type="checkbox" aria-label="Select all"></th>
        <th scope="col" aria-sort="none"><button type="button">Fruit</button></th>
        <th scope="col" aria-sort="none"><button type="button">Jars</button></th>
      </tr>
    </thead>
    <tbody>
      <tr><td><input type="checkbox" aria-label="Select quince"></td><td>Quince</td><td>12</td></tr>
      <tr><td><input type="checkbox" aria-label="Select damson"></td><td>Damson</td><td>3</td></tr>
    </tbody>
  </table>
</insufferable-table>
```

**With the script alone:** a press sorts, numbers as numbers, and the box at the top ticks all the rows. **Missing:** nothing shows the order.

```css
insufferable-table { display: block; overflow: auto }
th[aria-sort=ascending] button::after { content: ' ▲' / '' }
th[aria-sort=descending] button::after { content: ' ▼' / '' }
```

The first line matters with the attribute `grid`, which makes the arrows walk the cells: without it, Page Down moves one row only.

## What you hear

Tabs and sorting act by themselves. For a menu and a tree, listen:

```js
document.addEventListener('click', (event) => {
  const item = event.target.closest('insufferable-menu > button')
  if (!item || event.defaultPrevented) return // an unavailable item's click arrives already cancelled
  console.log('act:', item.textContent)
})
document.addEventListener('command', (event) => {
  if (event.command !== '--select' || !event.source.matches('insufferable-tree li')) return
  console.log('chosen:', event.source.querySelector('span').textContent)
}, true) // this event does not bubble
```

The combobox's field sends `input` and `change`, and the table's boxes `change`, as any field does.

## Tested

| | |
| --- | --- |
| Tried, 1 January 2027 | The pieces above as printed, with the scripts in `dist`, in Playwright's Chromium 153, Firefox 155 and WebKit 26.6 on macOS |
| Not tried | The 0.5.5 release, a bundler, a screen reader, a phone, a contrast theme, right to left |
| To run it again, or cite it | Build the repository, then [the check](../../specs/007-recipes/probes/one-element-alone.mjs), and [how](./how-it-was-tried.md) |
