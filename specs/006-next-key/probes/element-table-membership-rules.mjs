// The patched copies of the built table module that the element-table-membership probes serve. Not a probe by itself.
import { readFileSync } from 'node:fs'

const built = readFileSync(new URL('../../../dist/components/table.js', import.meta.url), 'utf8')
export const swap = (code, from, to) => { if (!code.includes(from)) throw new Error(`table.js no longer holds: ${from}`); return code.replace(from, to) }

const BOXES = "return [...this.querySelectorAll('tbody input[type=checkbox]:not(:disabled)')];"
const ALL = "return this.querySelector('thead input[type=checkbox]');"
const CHANGE = "box.closest('thead')"
const SYNC = `const all = this.#all;
        if (!all)
            return;
        const boxes = this.#boxes;
        const checked = boxes.filter((box) => box.checked).length;
        all.checked = boxes.length > 0 && checked === boxes.length;
        all.indeterminate = checked > 0 && checked < boxes.length;`

// (b) the map's selector
const b = "return [...this.querySelectorAll('tbody:not([hidden]) > tr:not([hidden]) > :first-child input[type=checkbox]:not(:disabled)')];"
// (c) the same, own table only
const c = `const table = this.querySelector('table');
        return [...(table?.querySelectorAll(':scope > tbody:not([hidden]) > tr:not([hidden]) > :first-child input[type=checkbox]:not(:disabled)') ?? [])].filter((box) => box.closest('table') === table);`
// (d) each header box governs its own column, own table only
const column = `#column(all) {
        const table = this.querySelector('table');
        const at = all.closest('th, td').cellIndex;
        return [...table.querySelectorAll(':scope > tbody:not([hidden]) > tr:not([hidden])')]
            .flatMap((row) => [...(row.cells[at]?.querySelectorAll('input[type=checkbox]:not(:disabled)') ?? [])])
            .filter((box) => box.closest('table') === table);
    }
    #onChange = (event) => {`
const dSync = `for (const all of this.querySelector('table')?.tHead?.querySelectorAll('input[type=checkbox]') ?? []) {
            const boxes = this.#column(all);
            const checked = boxes.filter((box) => box.checked).length;
            all.checked = boxes.length > 0 && checked === boxes.length;
            all.indeterminate = checked > 0 && checked < boxes.length;
        }`
const dChange = `if (box.closest('thead') && box.closest('table') === this.querySelector('table'))
            for (const row of this.#column(box))
                row.checked = box.checked;
        this.#sync();`
// (e) is (c), and the header's box is the one in the first cell of the own table's head, and only it does bulk work
const eAll = "return this.querySelector('table')?.querySelector(':scope > thead > tr > :first-child input[type=checkbox]') ?? null;"

export const rules = {
  a: built,
  b: swap(built, BOXES, b),
  c: swap(built, BOXES, c),
  d: swap(swap(swap(built, SYNC, dSync), `if (box.closest('thead'))
            for (const row of this.#boxes)
                row.checked = box.checked;
        this.#sync();`, dChange), '#onChange = (event) => {', column),
  e: swap(swap(swap(built, BOXES, c), ALL, eAll), CHANGE, 'box === this.#all'),
}
export { built }
