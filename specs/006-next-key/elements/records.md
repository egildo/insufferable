# Records: table, card, empty, chips

Each of these holds records. The question for the family is what the kit may say about them without being told. The table says which rows are chosen, what order they stand in and where the keyboard is. Chips and cards hold a list. The empty state says that there is nothing.

**The faults come from guessing by position.** Any box in the body was taken for the row's. Any table inside another was taken for ours. A row's name was drawn as a column's, because both are `th`. The cure each time is a boundary the document can say in a sentence. In card, empty and chips the code is mostly sound, and the published example is what misleads.

**The edits are written out,** in seven patches made against `cda1976`: rules, tokens, documents and pages, word for word. The table has four, since each may be refused without the others. On a fresh copy, built, each one passes the kit's type check and 108 tests alone, and so do the seven together, laid in either direction (**observed**). `git apply specs/006-next-key/elements/records-<name>.patch` lays one in. If a hunk no longer applies, the section says what it must achieve. A line for each element goes into `CHANGELOG.md` by hand.

**Two probes hold the proofs.** [`element-records-table.mjs`](../probes/element-records-table.mjs) runs the module as shipped, with each of its three diffs, and with all of them. [`element-records-pages.mjs`](../probes/element-records-pages.mjs) reads the kit's own pages and documents. After `pnpm build`, give each the names of what is in, and it judges the built kit:

```sh
node specs/006-next-key/probes/element-records-table.mjs membership sorting grid
node specs/006-next-key/probes/element-records-pages.mjs table-membership table-sorting table-grid table-headings card empty chips
```

On the kit as shipped the second fails on each of its seven names, some only because the specimen it reads is not there yet. A third, [`tried-records.mjs`](../probes/tried-records.mjs), does the whole round by itself: it builds a fresh copy with the seven patches, runs the tests, both probes and the chips' probe there, and then tries what was corrected after the first trials. It passes (**observed**). “All three” means Chromium 153, Firefox 155 and WebKit 26.6 under Playwright. No installed browser and no screen reader was tried for anything here.

## Table

**Change**, in four parts that can be built and refused apart. The first three meet in `table.ts` but touch different lines, so give the four to one worker, one commit each.

| Part | What a person meets today | Patch | State |
| --- | --- | --- | --- |
| [Which box selects the row](#which-box-selects-the-row) | Select all also marks every order as paid | `records-table-membership` | Ready |
| [Sorting](#sorting) | A heading in a form does nothing, and in Firefox Enter no longer saves | `records-table-sorting` | Ready |
| [The grid](#the-grid) | The arrows are dead if the script came late; Tab can pass the table by | `records-table-grid` | Ready |
| [Headings](#headings) | The name of the thing is the faintest word in its row | `records-table-headings` | Ready; [the look](../sketches/table.html) ruled 27 December |

**Who uses it.** Tabularius wraps its tables in the element (**read**). One of them, *Carves*, has a box in the first cell of each row and none in the header, and its script sets `checked` itself. It behaves alike before and after ([scout](../notes/elements/table-membership.md), observed on a copy of its markup). No box that selects a row was found outside a first cell in any tool searched.

### Which box selects the row

#### Case and evidence

“Select these for printing, leave their paid flags alone.” [The recipe](../recipes/all-of-these.md) has to tell people not to use our element for this. All of it is **observed**, in all three unless said:

- Select all ticks every enabled box in the bodies: *Paid*, and the rows a filter has hidden.
- *Reserved* ticked alone turns the header's box to mixed, though no row is chosen or tinted.
- A second box in the header, “Show paid”, ticks everything too.
- Select all in a table inside a cell also ticks every row of the outer table.
- After a Reset the header's box of a partly ticked table stays mixed. In Chromium it is stale after Back as well.

#### Before and after

The markup does not change. **The row's box is the enabled checkbox in the first cell of a row, where neither the row nor its body is `hidden`. The header's box is the one in the first cell of the header. Any other checkbox is the app's.** The stylesheet has always drawn the tint by this rule; now the script agrees with it.

```ts
get #all() {
  return this.querySelector('table')?.querySelector<HTMLInputElement>(':scope > thead > tr > :first-child input[type=checkbox]') ?? null;
}

get #boxes() {
  const table = this.querySelector('table');
  return [...(table?.querySelectorAll<HTMLInputElement>(':scope > tbody:not([hidden]) > tr:not([hidden]) > :first-child input[type=checkbox]:not(:disabled)') ?? [])]
    .filter((box) => box.closest('table') === table);
}
```

In `#onChange` the bulk work asks `box === this.#all`. The element also counts again a task after a `reset` heard at the root of its tree, and at the window's `pageshow`. Both listeners go when it is disconnected.

| Two orders, and one hidden | Header's box | Ticked |
| --- | --- | --- |
| *Reserved* ticked on the first | clear | that flag |
| Select all | ticked | both orders, not the hidden one, no other flag |
| One taken back | mixed | the other order |
| Sorted, either way | mixed | the same |
| Every row filtered away, header pressed | clear | nothing new |

The cases that needed a decision:

- **A label or a `span` round the box** changes nothing.
- **Two boxes in the first cell** are both taken. The element cannot know which is meant, so the document asks for one.
- **A row whose box is `disabled`** keeps its tick and its tint, and is not counted.
- **No row to choose:** the box is clear, and a press leaves it clear. Disabling it needs a field to remember who did it, and fails in one order of events ([scout](../notes/elements/table-membership.md)). An app that wants it disabled writes so.
- **A table with boxes inside the first cell:** Select all leaves them alone, but one of them ticked still tints the outer row. I left the sheet as it is. The exact selector sees only one wrapper round a box, so it would break a plausible page to serve one that nobody has.

**Considered: the column where the header's box stands.** It is the only rule that serves a choosing box elsewhere than first, and it would make “Show paid” tick the paid flags. But CSS cannot follow a column without a written list of positions, so the tint and the script would disagree. It also counts wrongly after a header cell with `colspan`, and costs some twenty lines. An attribute to mark the box was not tried: the first cell already says it in every page we have.

**Who pays.** A page whose choosing box is not first gets a header box that does nothing. We know of none. The answer to [what “Select all” takes](../map.md#for-the-author) is the map's recommendation; if the author wants hidden rows taken, only the two `:not([hidden])` go.

#### Edits, proof and exit

`table.ts` (its head comment, `#all`, `#boxes`, `#onChange`, the two listeners), one description in `table.tokens.json`, `table.md`, and a specimen with *Reserved* in `dev/table.html`. The selector of the tint, the bar and the drawings stay alone.

**Tried:** typed again from this section and run in all three; the patch laid on a fresh copy, built and run. **Not:** installed browsers.

The table's probe holds the cases above, with and without `grid`, with two bodies, a second header box, a sort, a Reset, Back, and a table inside a cell. Stop when both probes pass with this name, and `pnpm test`. The recipe's “Not yet, though” paragraph then goes. To undo, revert the commit. **Left:** Back in installed browsers.

### Sorting

#### Case and evidence

“I pressed Kilograms and nothing moved.” The table stands in a form, and its headings say `<button>` and no more. In HTML [such a button with a command does nothing](https://html.spec.whatwg.org/multipage/form-elements.html#the-button-element) inside a form (**read**). In Firefox it also takes the Enter meant for Save, and nothing is saved (**observed**).

A second fault was not in the map. A sortable table inside a cell of another: after one tick in the inner table, its headings point at the outer element. The next press sorts the inner rows and erases the outer table's own mark (**observed**, all three).

#### Before and after

Two changes in `table.ts`. The type is written after `aim`, only where there is none, so a written `type="submit"` stands. It works even when the script is late (**observed**, [probe](../probes/element-table-sort-button.mjs)).

```ts
get #headers() {
  return [...this.querySelectorAll<HTMLTableCellElement>('thead th[aria-sort]')].filter((header) => header.closest(this.localName) === this);
}

// in #sync, after aim(button, this.id)
if (!button.hasAttribute('type')) button.type = 'button';
```

Until the script arrives, an untyped heading still sends the form, so the document's example writes the type too.

**Three things stay in the app's hands,** and the document now says so.

- **`aria-sort="none"` is what says that a column sorts.** The Authoring Practices' example, which our document cites, removes the attribute from the other headings. An app that copies it gets a heading drawn as an ordinary outlined button (**observed**). I keep `none`. It is ARIA's own word for “not sorted”, although ARIA would rather see the mark on [one heading at a time](https://www.w3.org/TR/wai-aria-1.2/#aria-sort) (**read**), and the mistake shows at the first try. Accepting `command="--sort"` as well would touch five selectors in three files, for a page nobody has written. *A screen reader that says “not sorted” at every heading would change my mind.*
- **The first `data` or `time` in a cell speaks for the whole cell.** The notebook's date under a name makes *Variety* sort by date. The cure is in the page: `<data value="Vranja">Vranja</data>` before the date. Three rules for the script were tried, and each breaks something that works now. The best breaks `CHF` before a figure, and would sort 1,200 before 900 ([scout](../notes/elements/table-sort.md)).
- **The mark is not watched.** Phase 1 said that the element cannot know when the order has become false. It can: 25 lines compare the rows after each change, in under 5 ms at a thousand rows. But the check is silent on the server's order, the app's own and anything typed in a field, and wrong for a row the app placed on purpose. The app knows what it did, and writes `none`.

#### Edits, proof and exit

`table.ts` and `table.md`. `keyOf`, `#order`, the sheets and the tokens stay alone. **One owner for the type:** [the scout of commands](../notes/elements/commands-and-ids.md) wants the same line in the tabs and the toolbar. If one worker takes all three, that hunk is dropped here.

**Tried:** as for the boxes, the late script and a written `type="submit"` included. **Not:** installed browsers.

The table's probe holds: Enter in a field saves, a heading sorts, the inner button still points at its own element. Stop when both probes pass with this name. To undo, revert the commit.

### The grid

#### Case and evidence

“I was on order 2, and the arrows did nothing.” She was there before the script. The grid puts its one Tab stop on the header's box, does not know that she is inside, and the next Tab leaves the table. “I made the window narrow, and now Tab skips the list.” A media query hid the column that held the stop. Both are **observed**, in all three. A third is new: inside a shadow root, an app that moves the focus to its search field as it removes her row sees the grid take the focus back.

#### Before and after

In `#syncGrid`, before the cell is looked up:

```ts
const active = (this.getRootNode() as Document | ShadowRoot).activeElement;
const focused = active && grid.flat().find((cell) => cell.contains(active));
if (focused) {
  this.#cell = focused;
  this.#held = true;
}
```

Whether the focus fell is then asked of the document, since a shadow root also answers `null` when the focus is elsewhere in the page: `const fell = !document.activeElement || document.activeElement === document.body`. And one observer looks at the element's own size:

```ts
#resize = new ResizeObserver(() => { if (this.hasAttribute('grid') && !this.#cell?.checkVisibility()) this.#sync(); });
```

The `const active` further down in `#syncGrid` goes, since this one takes its place; the patch does so. It does the work only when the stop no longer shows. The scout's version ran the whole of `#sync` at each step of a drag. His other one, watching the cell itself, raised an error in WebKit. This one raised none (**observed**).

| She | Now | After |
| --- | --- | --- |
| is on order 2 when the script arrives, Down | stays | order 3 |
| narrows the window, then Tab | passes the table by | enters it |
| stands on the cell as its column goes | the focus falls to the page | Firefox and WebKit: the column beside it, in her row. Chromium: it may still fall. Tab enters again, but if the column was the last, Tab passes the table by and Shift+Tab enters |

**Not mended, and said in the document.** A column hidden from a stylesheet, by a class or a query, while the element's own size stays as it was, as in a pane of a set width. `hidden` on the cells is always noticed. The Chromium case above has a cure, which can then take back a focus she has moved by a click, and that is worse.

#### Edits, proof and exit

**Tried:** the three cases, the box of one size, `hidden` on the cells and Shift+Tab, on the built patch. **Not:** installed Chrome, a finger, a screen reader.

`table.ts` and `table.md`. `keys.ts`, `#targetOf` and the sheet stay alone. The table's probe holds the cases above, a table hidden and shown again, and a focus that truly fell in a shadow root, which must still come back. Stop when both probes pass with this name. To undo, revert the commit.

#### The choices that wait for the author

**Ruled 27 December:** all seven confirmed.

They were built on 26 December under [A table that is worked](../../../decisions.md#a-table-that-is-worked). I would confirm all seven as they stand. The first three cost something to somebody.

| Choice | As built | The other side costs | I would |
| --- | --- | --- | --- |
| A cell with several controls | The cell takes the focus, and its controls stay Tab stops: 21 for ten orders with two buttons each | Enter to go in, Escape to come out: 1 stop, some twenty lines more. Tab no longer goes from field to field, and Escape no longer clears a search field | Keep, and tell people to give each control its column. ARIA says authors *should* offer a way in, so this is the first to reopen when a tool cannot split the cell |
| A control that is unavailable | `disabled` is passed over. `aria-disabled` is reached, and still sends its press | The kit would have to refuse for the app; not tried | Keep. It is the map's [first question](../decisions.md#can-the-arrows-reach-what-is-not-available), answered the same way |
| A row that is chosen | The checkbox alone says it | `aria-selected` on each row and `aria-multiselectable` on the grid, rewritten at each tick; perhaps heard twice | Keep, until a chosen row is heard both ways |
| The header as the first row | Reached, all its cells | Leaving out the plain ones saves no key to the first order, and Down lands in the wrong column | Keep |
| The role written by the script | Yes | Written by the page, it promises keys that are not there yet | Keep |
| Bringing back a lost focus | Only if the grid held it | None. It still takes the focus back if the app removes the row while it is leaving | Keep |
| `aria-readonly` | Not written | One attribute, untrue where a cell holds a field | Keep. [ARIA says](https://www.w3.org/TR/wai-aria-1.2/#grid) that its absence promises no editing (**read**) |

### Headings

#### Case and evidence

“Which one has 4 kilos?” She looks along the row to the name, and it is the smallest and palest text there: 13 px in the second grey, beside 16 px in black. It sits 5 to 6 px higher than its row, and the line under it is another grey (**observed**, all three). Tabularius repairs that line in its own sheet (**read**, `page.css`). The markup is what we ask for, `<th scope="row">`.

The sort mark has the opposite fault: it speaks. Its glyph is in the name of the button and in that of the column (**observed**, Chromium's tree), so a screen reader may read a private character at each cell (**reasoned**).

#### Before and after

[See both](../sketches/table.html). One selector in [`table.css`](../../../src/components/table.css), `th` to `th:not(:where([scope=row]))`: the header's look no longer reaches a row's own header, which keeps the look of every cell. It weighs what `th` weighed. No token is added.

Each of the three marks gains an empty spoken text, after the plain line, so that a browser too old for it keeps the mark:

```css
content: '\eb1d';
content: '\eb1d' / '';
```

**Who pays.** In a list of keys or of properties the quiet name read well, and it now looks like its value. The markup is the same as in a table of records, so no selector can tell them apart. A page that wants it quiet writes `th[scope=row] { color: var(--ins-color-text-2); font: var(--ins-typography-label) }`. The 50 row headers on 17 of our pages change with no edit. At 320 px a long name takes more room. A theme's `ins.table.header` no longer reaches row headers.

**Considered.** *Medium weight* for the name needs a new token, and a name in the first column is found without it. *`tbody th`* also catches column headings written without a `thead`. A `th` with no `scope` keeps the old look, and the document asks for the `scope`.

#### Edits, proof and exit

**Tried:** the patch built and compared with the shipped kit in all three; the calendar is unchanged. The names without the glyph were read in Chromium's tree only. **Not:** an older browser, a screen reader.

`table.css`, three descriptions in `table.tokens.json`, `table.md`, the description in the cell's drawing, and in `dev/table.html` the anatomy and the invoice, whose names become row headers. The pages' probe compares a row header with the cell beside it, and a column header must still differ. In Chromium it finds no private character in any name. Stop when it passes with this name. To undo, revert the commit.

## Card

**Change, the document and its page only.** The surface is right. What was missing is which element to write, and which part of the card is the link.

**Case.** “Share this one.” Each card has a title and a Share. A button may not stand inside a link, so only the title can be the link. Forty buttons called Share are forty equal names. Our page has Open and Share as two buttons that name nothing.

**After.** `card.md` says when a card is an `article`, a `section` or a `div`, and that a list to be counted is `ul`, `li`, `article class="card"`, with the bullets, indent and margin taken off by the page and `role="list"` written. It gains one example, whose button is called “Share Quince paste” (**observed** in Chromium's tree; it sends nothing in a form, all three):

```html
<article class="card" aria-labelledby="paste">
  <h2 id="paste"><a href="/recipes/paste">Quince paste</a></h2>
  <p>Set hard, cut in squares.</p>
  <p><button type="button" id="share-paste" aria-labelledby="share-paste paste">Share</button></p>
</article>
```

**`li.card`, declined.** The map would allow it when the file is open. It costs four selectors, and the app must still remove the list's indent and margin. It buys only the joining of cards in a counted list, and nobody has asked for that. An `article` inside the `li` is drawn and counted today. *A tool that joins a counted list would change my mind.*

**`details.card`, declined.** Practical-pig writes it. The kit already gives a `details` its edge, and the card's rules would close its paragraphs together, from 16 px to 0 (**observed**). Giufa's `button.card` is its own drawing.

**Edits:** `card.md` and the first card of `dev/card.html`. The tokens stay alone. The patch for [chips](#chips) edits other lines of the same page, and adds one rule to `card.css` for its own reason. **Tried:** the button's name, the link and the form, in all three. **Not:** the sentence on a counted list, which no screen reader has heard.

Stop when the pages' probe passes with `card`.

## Empty

**Change**, small: two heading levels in the sheet, four sentences in the document.

**Case.** “It says I have no recipes. I had forty.” The reading had failed, and the page had copied our one example. The example's buttons also do nothing without a script. And the document leaves the heading's level to the page, but an `h5` or `h6` keeps the grey of the words under it (**observed**, all three).

**After.** [See both](../sketches/empty.html). In [`empty.css`](../../../src/components/empty.css), `:is(h1, h2, h3, h4)` becomes `:is(h1, h2, h3, h4, h5, h6)` in both places. `empty.md` then has:

- a link as the action, which works before any script, and one sentence on when it is a button;
- a table of four nothings with their words: none made, none found, not yours to see, not loaded;
- how it is announced: not by itself. The app writes the same words into a `role="status"` that was there from the start, outside the box (**observed** in Chromium's tree; not heard);
- where the focus goes when the box takes the place of a list that held it: the field that adds, else the list's heading. In all three it falls to the page today. A heading takes it only with `tabindex="-1"`, and the document says so.

**`p.empty`, declined.** Almendron writes it in seven places, and five tools each draw one quiet line of their own. In a pane that line is right, and it is a plain `<p>`. The box is 94 px tall where the line is 24. *If the author wants one quiet grey line for all his tools, that is a class for the shared family, not a smaller box.*

**Tried:** both heading levels, the link without a script, and the heading's focus with and without `tabindex`, in all three. **Not:** the announcement, heard.

**Edits:** `empty.css`, `empty.md`, `dev/empty.html`. The tokens stay alone. The name `.button` in the sheet is styled by nobody. It does no harm, and I left it. Stop when the pages' probe passes with `empty`; its control is the `h4`, whose colour the `h6` must match.

## Chips

**Change:** a long value stays in its chip, and the example says what the app owes.

### Case and evidence

“I cannot reach the cross.” The value is a long address in a pane of 280 px. The chip runs out of the pane, its button goes with it, and the page scrolls sideways (**observed**, all three). The BelType studio has repaired this for itself (**read**).

The example teaches three more faults, all **observed** in all three:

- Its button has no `type`, so in a form it is dead. The same line stands on six pages of ours and in the example app.
- After the last chip nothing has the focus. On `dev/card.html`, `dev/demo.html` and the example app that is so after *every* chip.
- A held Enter empties the list.

### Before and after

[See both](../sketches/chips.html). In [`chips.css`](../../../src/components/chips.css) the item takes `min-inline-size: 0`, and a `code` or `span` in it takes that and `overflow-wrap: break-word`. In [`card.css`](../../../src/components/card.css), since a card is a grid and would grow to the longest word:

```css
& > ul.chips {
  min-inline-size: 0;
}
```

The rule stands in the card's sheet because the kit's own tests read a `.card` in `chips.css` as a variant of chips (**observed**).

**Not the scout's cure.** He proposed one declaration, `overflow-wrap: anywhere` on the chip. It holds the long value, but it also lets a *short* one be squeezed: beside a long text, “Quince” took up to six lines, one letter to a line ([probe](../probes/element-records-chips.mjs), observed). With the rules above it stays whole.

**Where it still runs out.** A flex row, a `fieldset` and a table cell grow to their longest word. The document names the page's cure for each: a `min-inline-size` on the list, `min-inline-size: 0` on the fieldset, a fixed table layout. The other price is the writer's: a value that may be long must stand in a `<code>` or a `<span>`. Bare text with nowhere to break overflows as it does today.

The document's example gains `type="button"`, and with it a script of the app's. A refusal leaves the focus where it was. A removal sends it to the next button, the one before, or the field that adds. A held Enter removes one, and its repeats are ignored in the field too, or after the last chip they send the form. An app that draws the list again keeps its `id`; one that answers later awaits. It works as printed (**observed**). A script of ours could not know of a refusal, so none ships.

The specimens follow: after the last chip the focus goes to the field, the heading or the rule's name above. On `dev/chips.html` a list with nothing of the kind above it still drops the focus, and the page says so.

“It is announced with its count” goes. Chromium counts the items. WebKit's [own source](https://github.com/WebKit/WebKit/blob/main/Source/WebCore/accessibility/AccessibilityNodeObject.cpp) makes a list without bullets a plain group, unless it stands in a `nav` or says `role="list"` (**read**). The document says when to write the role. I did not put it in the example: nobody has heard the difference yet.

In `manual.md`, the tag input no longer adds a chip at every `change`. With that, a click on Save made a chip and sent nothing. How a set of words is sent, as lines in a `textarea`, is [the recipe's](../recipes/one-you-never-stocked.md#several-words).

### Edits, proof and exit

`chips.css`, `card.css`, `chips.md`, the type on every remove button (`dev/chips.html`, `card`, `demo`, `index`, `studio`, `shell`, `examples/app/index.html`), the handler in four of those pages, one line in `manual.md`. The tokens and the drawing stay alone. The [field's plan](./answers.md#field) edits other lines of `dev/demo.html` and the example app. Whoever plans the combobox leaves the manual's line to this patch.

The pages' probe holds the long value, the last chip, the held Enter, and the document's example run as printed inside a form. The chips' probe, given the word `chips`, holds the short value beside a long one and the four places, with `anywhere` as its control. Stop when both pass, and `pnpm test`. To undo, revert the commit.

**Tried:** the built patch in all three, the printed script with a list drawn again, and the card page's last chip. **Not:** the example app's page, which was read only; Arabic broken inside a word; what VoiceOver says of the list, with the role and without it.
