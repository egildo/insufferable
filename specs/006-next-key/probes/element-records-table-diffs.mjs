// The three diffs of elements/records.md for src/components/table.ts, as [before, after] pairs of its source. Not a probe by itself.
// `source(...names)` returns the patched TypeScript, `served(...names)` the same with its types taken out, as a browser wants it.
import { readFileSync } from 'node:fs'
import { stripTypeScriptTypes } from 'node:module'

export const diffs = {
  membership: [
    [`  get #all() {
    return this.querySelector<HTMLInputElement>('thead input[type=checkbox]');
  }

  get #boxes() {
    return [...this.querySelectorAll<HTMLInputElement>('tbody input[type=checkbox]:not(:disabled)')];
  }
`, `  /** The box that speaks for all the rows: the one in the first cell of the header. */
  get #all() {
    return this.querySelector('table')?.querySelector<HTMLInputElement>(':scope > thead > tr > :first-child input[type=checkbox]') ?? null;
  }

  /** The boxes that speak for a row: enabled, in its first cell, the row not \`hidden\`, and in no table inside that cell. */
  get #boxes() {
    const table = this.querySelector('table');
    return [...(table?.querySelectorAll<HTMLInputElement>(':scope > tbody:not([hidden]) > tr:not([hidden]) > :first-child input[type=checkbox]:not(:disabled)') ?? [])]
      .filter((box) => box.closest('table') === table);
  }
`],
    ["    if (box.closest('thead')) for", '    if (box === this.#all) for'],
    [`  #stops = new Set<HTMLElement>();
`, `  #stops = new Set<HTMLElement>();
  /** Where a form's \`reset\` is heard, and the count made again: the boxes change after the event, so a task later. */
  #root: Node = this;
  #recount = () => { setTimeout(() => this.#sync()); };
`],
    [`    this.addEventListener('command', this.#onCommand);
`, `    this.#root = this.getRootNode();
    // A Reset, and Chromium's Back, change the boxes and send no \`change\`.
    this.#root.addEventListener('reset', this.#recount);
    window.addEventListener('pageshow', this.#recount);
    this.addEventListener('command', this.#onCommand);
`],
    [`    this.removeEventListener('command', this.#onCommand);
`, `    this.#root.removeEventListener('reset', this.#recount);
    window.removeEventListener('pageshow', this.#recount);
    this.removeEventListener('command', this.#onCommand);
`],
  ],
  sorting: [
    ["    return [...this.querySelectorAll<HTMLTableCellElement>('thead th[aria-sort]')];",
      "    // Not those of another element of this kind inside a cell: its headers are its own.\n    return [...this.querySelectorAll<HTMLTableCellElement>('thead th[aria-sort]')].filter((header) => header.closest(this.localName) === this);"],
    [`      aim(button, this.id);
`, `      aim(button, this.id);
      // Inside a form, a button with a command and no type is dead, and in Firefox it takes the Enter meant for Save.
      if (!button.hasAttribute('type')) button.type = 'button';
`],
  ],
  grid: [
    [`    const row = grid.findIndex((cells) => cells.includes(this.#cell!));
    if (row >= 0) this.#at`, `    // Whoever is already inside, when the script or \`grid\` arrives, keeps her place.
    const active = (this.getRootNode() as Document | ShadowRoot).activeElement;
    const focused = active && grid.flat().find((cell) => cell.contains(active));
    if (focused) {
      this.#cell = focused;
      this.#held = true;
    }
    const row = grid.findIndex((cells) => cells.includes(this.#cell!));
    if (row >= 0) this.#at`],
    [`    const active = (this.getRootNode() as Document | ShadowRoot).activeElement;
    const fell = !active || active === document.body;
    if (this.#cell && (fell || (this.contains(active) && (`, `    // Asked of the document: in a shadow root, \`active\` is also null when the focus is elsewhere in the page.
    const fell = !document.activeElement || document.activeElement === document.body;
    if (this.#cell && (fell || (active && this.contains(active) && (`],
    [`  #observer = new MutationObserver(() => this.#sync());
`, `  #observer = new MutationObserver(() => this.#sync());
  /** A width can hide the column that holds the one tab stop, and Tab would then pass the table by. */
  #resize = new ResizeObserver(() => { if (this.#cell && !this.#cell.checkVisibility()) this.#sync(); });
`],
    [`    this.#sync();
  }

  disconnectedCallback() {
`, `    this.#sync();
    this.#resize.observe(this);
  }

  disconnectedCallback() {
`],
    [`    this.#observer.disconnect();
`, `    this.#observer.disconnect();
    this.#resize.disconnect();
`],
  ],
}

export const source = (...names) => names.flatMap((name) => diffs[name]).reduce((text, [from, to]) => {
  if (text.split(from).length !== 2) throw new Error(`table.ts no longer holds, once: ${from.slice(0, 70)}`)
  return text.replace(from, () => to)
}, readFileSync(new URL('../../../src/components/table.ts', import.meta.url), 'utf8'))

export const served = (...names) => stripTypeScriptTypes(source(...names)).replace(/(from '[^']+)\.ts'/g, "$1.js'")
