// The three table changes of elements/records.md, typed again from the section's prose, not from its patches. Not a probe by itself.
// Where the prose does not say, the line is marked "guess". `served(...names)` is the module as a browser wants it.
import { readFileSync } from 'node:fs'
import { stripTypeScriptTypes } from 'node:module'

const src = readFileSync(new URL('../../../src/components/table.ts', import.meta.url), 'utf8')

const swap = (text, from, to) => { if (!text.includes(from)) throw new Error(`hunk not found: ${from}`); return text.replace(from, () => to) }

const changes = {
  membership: [
    // the two getters, as printed
    [`  get #all() {
    return this.querySelector<HTMLInputElement>('thead input[type=checkbox]');
  }

  get #boxes() {
    return [...this.querySelectorAll<HTMLInputElement>('tbody input[type=checkbox]:not(:disabled)')];
  }
`, `  get #all() {
    return this.querySelector('table')?.querySelector<HTMLInputElement>(':scope > thead > tr > :first-child input[type=checkbox]') ?? null;
  }

  get #boxes() {
    const table = this.querySelector('table');
    return [...(table?.querySelectorAll<HTMLInputElement>(':scope > tbody:not([hidden]) > tr:not([hidden]) > :first-child input[type=checkbox]:not(:disabled)') ?? [])]
      .filter((box) => box.closest('table') === table);
  }
`],
    [`if (box.closest('thead')) for`, `if (box === this.#all) for`],
    // guess: the names, the fields, and that the root is remembered for the removal
    [`  #stops = new Set<HTMLElement>();\n`, `  #stops = new Set<HTMLElement>();\n  #root: Node = this;\n  #again = () => { setTimeout(() => this.#sync()); };\n`],
    [`    this.addEventListener('command', this.#onCommand);\n`, `    this.#root = this.getRootNode();\n    this.#root.addEventListener('reset', this.#again);\n    window.addEventListener('pageshow', this.#again);\n    this.addEventListener('command', this.#onCommand);\n`],
    [`    this.removeEventListener('command', this.#onCommand);\n`, `    this.#root.removeEventListener('reset', this.#again);\n    window.removeEventListener('pageshow', this.#again);\n    this.removeEventListener('command', this.#onCommand);\n`],
  ],
  sorting: [
    [`return [...this.querySelectorAll<HTMLTableCellElement>('thead th[aria-sort]')];`, `return [...this.querySelectorAll<HTMLTableCellElement>('thead th[aria-sort]')].filter((header) => header.closest(this.localName) === this);`],
    [`      aim(button, this.id);\n`, `      aim(button, this.id);\n      if (!button.hasAttribute('type')) button.type = 'button';\n`],
  ],
  grid: [
    [`  #observer = new MutationObserver(() => this.#sync());\n`, `  #observer = new MutationObserver(() => this.#sync());\n  #resize = new ResizeObserver(() => { if (this.#cell && !this.#cell.checkVisibility()) this.#sync(); });\n`],
    // guess: where the observer starts and stops
    [`    this.#sync();\n  }\n\n  disconnectedCallback`, `    this.#sync();\n    this.#resize.observe(this);\n  }\n\n  disconnectedCallback`],
    [`    this.#observer.disconnect();\n`, `    this.#observer.disconnect();\n    this.#resize.disconnect();\n`],
    [`    const row = grid.findIndex((cells) => cells.includes(this.#cell!));\n    if (row >= 0) this.#at`, `    const active = (this.getRootNode() as Document | ShadowRoot).activeElement;
    const focused = active && grid.flat().find((cell) => cell.contains(active));
    if (focused) {
      this.#cell = focused;
      this.#held = true;
    }
    const row = grid.findIndex((cells) => cells.includes(this.#cell!));
    if (row >= 0) this.#at`],
    // guess: the second `const active` goes (two in one function is a SyntaxError), and `active &&` is added for the type checker
    [`    const active = (this.getRootNode() as Document | ShadowRoot).activeElement;\n    const fell = !active || active === document.body;\n`, `    const fell = !document.activeElement || document.activeElement === document.body;\n`],
    [`(this.contains(active) && (`, `(active && this.contains(active) && (`],
  ],
}

export const source = (...names) => names.flatMap((name) => changes[name]).reduce((text, [from, to]) => swap(text, from, to), src)
export const served = (...names) => stripTypeScriptTypes(source(...names)).replaceAll(/(from '\.\.\/\w+)\.ts'/g, "$1.js'")
