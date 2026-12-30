/**
 * `<insufferable-table>`: a native `<table>` that sorts and selects. The table is the page's own
 * markup, and without script it is a table whose sort buttons do nothing and whose boxes check.
 *
 * Sorting. A column that sorts has `aria-sort="none"` on its header cell and a `<button>` holding
 * its title, as the WAI-ARIA Authoring Practices' sortable table has
 * (https://www.w3.org/WAI/ARIA/apg/patterns/table/examples/sortable-table/). Each button sends
 * `--sort` to the element, unless it names another command, or another target with its own
 * `commandfor`. Unless the app cancels the command, or the button is `aria-disabled`, the element
 * sets `aria-sort` on that header, `ascending` and then `descending` at each press, `none` on the
 * others, and puts the rows of each `<tbody>` in that order. A cell is read as the `value` of a
 * `<data>` or the `datetime` of a `<time>` it holds, else as its text; numbers sort as numbers, and
 * text in the page's language, digits by value and any case. An app that holds its rows elsewhere
 * cancels the command, sorts, and writes `aria-sort` itself.
 *
 * Selecting. A row is selected by the checkbox in its first cell. The checkbox in the header's first
 * cell checks and unchecks all the enabled ones whose row is not `hidden`, and shows that only some
 * are checked as a checkbox does (`indeterminate`). Any other checkbox is the app's. A row with its
 * box checked takes the accent's tint, from the stylesheet. The element writes no event of its own:
 * the checkboxes' `change` is the platform's, and the app reads which are checked.
 *
 * Working. With the attribute `grid`, the table is one that is worked and not only read: a grid, as
 * the Authoring Practices describe it (https://www.w3.org/WAI/ARIA/apg/patterns/grid/), without
 * editing. The element writes `role="grid"` on the table and keeps one tab stop, and the arrows,
 * Home, End, Page Up and Page Down move it from cell to cell, the header's among them. The focus
 * lands on the control of a cell that holds just one, else on the cell. When the row that has it
 * goes, it moves to the row that took its place. Moving sends no command: it is not choosing.
 *
 * Light DOM: `commandfor` finds its target by id in the same tree.
 */

import { commands } from '../commands.ts';
import { freeId } from '../elements.ts';
import { gridMove } from '../keys.ts';

/** Sets an attribute only when it differs, so the observer does not hear the element's own writes twice. */
function set(element: Element, name: string, value: string) {
  if (element.getAttribute(name) !== value) element.setAttribute(name, value);
}

/**
 * The `commandfor` an element of this kind last wrote on each button. A value the app wrote
 * stands; one an element wrote is its own, and is rewritten when the button moves into another
 * element of this kind.
 */
const aimed = new WeakMap<Element, string>();

/** Points a button at the element, unless the app pointed it somewhere of its own. */
function aim(button: Element, id: string) {
  const current = button.getAttribute('commandfor');
  if (current !== null && current !== aimed.get(button)) return;
  set(button, 'commandfor', id);
  aimed.set(button, id);
}

/** What a cell stands for when it is sorted: a typed value it holds, else its text. */
function keyOf(cell: Element | undefined) {
  const typed = cell?.querySelector('data[value], time[datetime]');
  return typed?.getAttribute('value') ?? typed?.getAttribute('datetime') ?? cell?.textContent?.trim() ?? '';
}

const isNumber = (key: string) => key !== '' && Number.isFinite(Number(key));

/** What can take focus in a cell. */
const CONTROLS = 'a[href], button, input, select, textarea, summary, [contenteditable], [tabindex]';

/** The controls that need the arrows, or the typing, for themselves: the grid leaves them their keys. */
const KEEPS_KEYS = 'select, textarea, [contenteditable], input:not([type=checkbox], [type=button], [type=submit], [type=reset], [type=image], [type=file])';

export class InsTable extends HTMLElement {
  #observer = new MutationObserver(() => this.#sync());
  /** A width can hide the cell that holds the one tab stop, or show cells again when none has it: Tab would then pass the table by. */
  #resize = new ResizeObserver(() => { if (this.hasAttribute('grid') && !this.#cell?.checkVisibility()) this.#sync(); });
  /** The grid's cell that holds the tab stop, and where it was when last seen, for when it goes. */
  #cell: HTMLTableCellElement | null = null;
  #at = { row: 0, column: 0 };
  /** Whether the focus is in the grid, or was until what had it went. */
  #held = false;
  /** What the element wrote a `tabindex` on, so that it takes back only its own. */
  #stops = new Set<HTMLElement>();
  /** Where a form's `reset` is heard, and the count made again: the boxes change after the event, so a task later. */
  #root: Node = this;
  #recount = () => { setTimeout(() => this.#sync()); };

  connectedCallback() {
    if (!this.id) this.id = freeId(this, 'ins-table');
    this.#root = this.getRootNode();
    // A Reset, and Chromium's Back, change the boxes and send no `change`.
    this.#root.addEventListener('reset', this.#recount);
    window.addEventListener('pageshow', this.#recount);
    this.addEventListener('command', this.#onCommand);
    this.addEventListener('change', this.#onChange);
    this.addEventListener('keydown', this.#onKeydown);
    this.addEventListener('focusin', this.#onFocusin);
    this.addEventListener('focusout', this.#onFocusout);
    // The app replaces rows or headers, or writes a box's `checked` or `disabled`; the buttons and the header's box follow.
    // A box checked by its property writes no attribute and sends no `change`: the platform tells no one, so neither can the element.
    this.#observer.observe(this, { childList: true, subtree: true, attributes: true, attributeFilter: ['checked', 'disabled', 'hidden', 'grid'] });
    this.#sync();
    this.#resize.observe(this);
  }

  disconnectedCallback() {
    this.#root.removeEventListener('reset', this.#recount);
    window.removeEventListener('pageshow', this.#recount);
    this.removeEventListener('command', this.#onCommand);
    this.removeEventListener('change', this.#onChange);
    this.removeEventListener('keydown', this.#onKeydown);
    this.removeEventListener('focusin', this.#onFocusin);
    this.removeEventListener('focusout', this.#onFocusout);
    this.#observer.disconnect();
    this.#resize.disconnect();
    this.#held = false;
  }

  get #headers() {
    // Not those of another element of this kind inside a cell: its headers are its own.
    return [...this.querySelectorAll<HTMLTableCellElement>('thead th[aria-sort]')].filter((header) => header.closest(this.localName) === this);
  }

  /** The box that speaks for all the rows: the one in the first cell of the header. */
  get #all() {
    return this.querySelector('table')?.querySelector<HTMLInputElement>(':scope > thead > tr > :first-child input[type=checkbox]') ?? null;
  }

  /** The boxes that speak for a row: enabled, in its first cell, the row not `hidden`, and in no table inside that cell. */
  get #boxes() {
    const table = this.querySelector('table');
    return [...(table?.querySelectorAll<HTMLInputElement>(':scope > tbody:not([hidden]) > tr:not([hidden]) > :first-child input[type=checkbox]:not(:disabled)') ?? [])]
      .filter((box) => box.closest('table') === table);
  }

  /** Wires each sort button to the element, shows in the header's box how many rows are checked, and keeps the grid. */
  #sync() {
    this.#syncGrid();
    for (const header of this.#headers) {
      const button = header.querySelector('button');
      if (!button) continue;
      aim(button, this.id);
      // Inside a form, a button with a command and no type is dead, and in Firefox it takes the Enter meant for Save.
      if (!button.hasAttribute('type')) button.type = 'button';
      if (!button.hasAttribute('command')) button.setAttribute('command', commands.sort);
    }
    const all = this.#all;
    if (!all) return;
    const boxes = this.#boxes;
    const checked = boxes.filter((box) => box.checked).length;
    all.checked = boxes.length > 0 && checked === boxes.length;
    all.indeterminate = checked > 0 && checked < boxes.length;
  }

  #onCommand = (event: Event) => {
    const { command, source } = event as CommandEvent;
    if (command !== commands.sort || event.defaultPrevented) return;
    const header = source instanceof Element && source.ariaDisabled !== 'true' ? source.closest<HTMLTableCellElement>('th[aria-sort]') : null;
    if (!header || !this.contains(header)) return;
    const order = header.getAttribute('aria-sort') === 'ascending' ? 'descending' : 'ascending';
    for (const other of this.#headers) set(other, 'aria-sort', other === header ? order : 'none');
    this.#order(header, order === 'ascending' ? 1 : -1);
  };

  /** Puts the rows of each body in the order of one column. */
  #order(header: HTMLTableCellElement, direction: 1 | -1) {
    const lang = (this.closest('[lang]') ?? (this.getRootNode() as ShadowRoot).host?.closest('[lang]'))?.getAttribute('lang') || document.documentElement.lang || undefined;
    const collator = new Intl.Collator(lang, { numeric: true, sensitivity: 'base' });
    const compare = (a: string, b: string) => (isNumber(a) && isNumber(b) ? Number(a) - Number(b) : collator.compare(a, b));
    for (const body of header.closest('table')?.tBodies ?? []) {
      const rows = [...body.rows];
      // The sort is stable, so rows with the same key keep the order they had.
      rows.sort((a, b) => direction * compare(keyOf(a.cells[header.cellIndex]), keyOf(b.cells[header.cellIndex])));
      body.append(...rows);
    }
  }

  #onChange = (event: Event) => {
    const box = event.target;
    if (!(box instanceof HTMLInputElement) || box.type !== 'checkbox') return;
    if (box === this.#all) for (const row of this.#boxes) row.checked = box.checked;
    this.#sync();
  };

  /** The grid's cells, row by row, the header's first: those that show, or, while the whole table does not, those not `hidden`. */
  get #grid() {
    const shows = this.checkVisibility() ? (each: HTMLElement) => each.checkVisibility() : (each: HTMLElement) => !each.hidden;
    return [...(this.querySelector('table')?.rows ?? [])]
      .filter(shows)
      .map((row) => [...row.cells].filter(shows))
      .filter((cells) => cells.length > 0);
  }

  /** What takes the focus in a cell: its control, when it holds just one that leaves the arrows alone, else the cell. */
  #targetOf(cell: HTMLTableCellElement): HTMLElement {
    const controls = [...cell.querySelectorAll<HTMLElement>(CONTROLS)].filter((control) => {
      // What waits in a closed menu or dialog is not in the cell yet.
      const away = control.closest('[hidden], [popover], dialog');
      return !control.matches(':disabled, input[type=hidden]') && !(away && cell.contains(away));
    });
    return controls.length === 1 && !controls[0].matches(KEEPS_KEYS) ? controls[0] : cell;
  }

  /** Writes the role and the one tab stop, and brings back a focus whose row, cell or control went. */
  #syncGrid() {
    const table = this.querySelector('table');
    if (!table || !this.hasAttribute('grid')) {
      if (this.#stops.size === 0) return;
      table?.removeAttribute('role');
      for (const stop of this.#stops) stop.removeAttribute('tabindex');
      this.#stops.clear();
      this.#cell = null;
      return;
    }
    set(table, 'role', 'grid');

    const grid = this.#grid;
    // Whoever is already inside, when the script or `grid` arrives, keeps their place.
    const active = (this.getRootNode() as Document | ShadowRoot).activeElement;
    const focused = active && grid.flat().find((cell) => cell.contains(active));
    if (focused) {
      this.#cell = focused;
      this.#held = true;
    }
    const row = grid.findIndex((cells) => cells.includes(this.#cell!));
    if (row >= 0) this.#at = { row, column: grid[row].indexOf(this.#cell!) };
    else {
      // The cell went: the one in its place now, in the row that took its row's place, or in the last.
      const cells = grid[Math.min(this.#at.row, grid.length - 1)];
      this.#cell = cells?.[Math.min(this.#at.column, cells.length - 1)] ?? null;
    }

    // Every cell's, not only those that show: a hidden cell keeps -1, so it is ready when it shows.
    const targets = new Set([...table.rows].flatMap((row) => [...row.cells]).map((cell) => this.#targetOf(cell)));
    for (const stop of this.#stops) {
      if (targets.has(stop)) continue;
      stop.removeAttribute('tabindex');
      this.#stops.delete(stop);
    }
    const stop = this.#cell && this.#targetOf(this.#cell);
    for (const target of targets) {
      this.#stops.add(target);
      set(target, 'tabindex', target === stop ? '0' : '-1');
    }

    // The focus fell to the page, or sits on what no longer takes it. Where the app has put it elsewhere, it stays.
    if (!this.#held) return;
    // Asked of the document: in a shadow root, `active` is also null when the focus is elsewhere in the page.
    const fell = !document.activeElement || document.activeElement === document.body;
    if (this.#cell && (fell || (active === this.#cell && stop !== active) || (active && this.contains(active) && (!active.checkVisibility() || active.matches(':disabled'))))) this.#focus(this.#cell);
  }

  /** Focuses a cell, or its control, and scrolls it clear of the header, which stays at the top over the rows. */
  #focus(cell: HTMLTableCellElement) {
    this.#targetOf(cell).focus();
    // Focusing alone can leave the cell partly outside the box.
    cell.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    const head = this.querySelector('thead th');
    if (!head || cell.closest('thead')) return;
    const under = head.getBoundingClientRect().bottom - cell.getBoundingClientRect().top;
    if (under > 0) this.scrollTop -= under;
  }

  #onKeydown = (event: KeyboardEvent) => {
    // A key pressed in one of several controls, or in a text field, is that control's.
    if (!this.#cell || event.target !== this.#targetOf(this.#cell) || !this.hasAttribute('grid')) return;
    if (event.defaultPrevented || event.altKey || event.metaKey || event.shiftKey) return;
    const grid = this.#grid;
    const row = grid.findIndex((cells) => cells.includes(this.#cell!));
    if (row < 0) return;
    const at = { row, column: grid[row].indexOf(this.#cell) };
    const next = gridMove(event.key, event.ctrlKey, at, grid.map((cells) => cells.length), this.#page(), this.matches(':dir(rtl)'));
    if (!next) return;
    // At an edge too: the key is the grid's, and does not scroll the page.
    event.preventDefault();
    if (next.row !== at.row || next.column !== at.column) this.#focus(grid[next.row][next.column]);
  };

  /** How many rows show at once under the header: what Page Up and Page Down move by. */
  #page() {
    const row = this.#cell!.parentElement!.offsetHeight;
    const head = this.querySelector('table')!.tHead?.offsetHeight ?? 0;
    return Math.max(1, Math.floor((Math.min(this.clientHeight, window.innerHeight) - head) / row));
  }

  #onFocusin = (event: FocusEvent) => {
    if (!this.hasAttribute('grid')) return;
    this.#held = true;
    const grid = this.#grid;
    const row = grid.findIndex((cells) => cells.some((cell) => cell.contains(event.target as Node)));
    if (row < 0) return;
    const column = grid[row].findIndex((cell) => cell.contains(event.target as Node));
    if (this.#cell) set(this.#targetOf(this.#cell), 'tabindex', '-1');
    this.#cell = grid[row][column];
    this.#at = { row, column };
    set(this.#targetOf(this.#cell), 'tabindex', '0');
  };

  #onFocusout = () => {
    // Some browsers send this as they remove what had the focus, some send nothing. Asked a task later, after the
    // observer has brought the focus back, the question has one answer everywhere.
    setTimeout(() => {
      this.#held = this.contains((this.getRootNode() as Document | ShadowRoot).activeElement);
    });
  };
}

if (!customElements.get('insufferable-table')) customElements.define('insufferable-table', InsTable);
