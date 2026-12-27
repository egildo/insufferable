// The patches to dist/components/table.js, served to these probes only. Each fails loudly if the file has moved on.
import { readFileSync } from 'node:fs'
const source = () => readFileSync(new URL('../../../dist/components/table.js', import.meta.url), 'utf8')
const swap = (text, from, to) => { if (text.split(from).length !== 2) throw new Error(`no place for: ${from.slice(0, 60)}`); return text.replace(from, () => to) }

export const patches = {
  // The grid takes the cell that has the focus, at every sync: a late script, `grid` added later, a move that keeps the focus.
  take: (s) => swap(s, 'const row = grid.findIndex((cells) => cells.includes(this.#cell));\n        if (row >= 0)',
    `const focused = grid.flat().find((cell) => cell.contains(this.getRootNode().activeElement));
        if (focused) { this.#cell = focused; this.#held = true; }
        const row = grid.findIndex((cells) => cells.includes(this.#cell));
        if (row >= 0)`),
  // In a shadow root, `activeElement` is null while the focus is elsewhere in the document: ask the document.
  fell: (s) => swap(s, 'const fell = !active || active === document.body;', 'const fell = !document.activeElement || document.activeElement === document.body;'),
  // Observes the element.
  box: (s) => {
    s = swap(s, '#stops = new Set();', '#stops = new Set();\n    #resize = new ResizeObserver(() => { window.runs = (window.runs ?? 0) + 1; this.#sync(); });')
    s = swap(s, 'this.#sync();\n    }\n    disconnectedCallback() {', 'this.#sync();\n        this.#resize.observe(this);\n    }\n    disconnectedCallback() {\n        this.#resize.disconnect();')
    return s
  },
  // Observes the one cell that holds the tab stop.
  cell: (s) => {
    s = swap(s, '#stops = new Set();', `#stops = new Set();
    #resize = new ResizeObserver(() => { window.runs = (window.runs ?? 0) + 1; if (this.checkVisibility() && this.#cell && !this.#cell.checkVisibility()) this.#sync(); });
    #watch() { this.#resize.disconnect(); if (this.#cell) this.#resize.observe(this.#cell); }`)
    s = swap(s, 'const stop = this.#cell && this.#targetOf(this.#cell);', 'this.#watch();\n        const stop = this.#cell && this.#targetOf(this.#cell);')
    s = swap(s, "set(this.#targetOf(this.#cell), 'tabindex', '0');\n    };", "set(this.#targetOf(this.#cell), 'tabindex', '0');\n        this.#watch();\n    };")
    return swap(s, 'disconnectedCallback() {', 'disconnectedCallback() {\n        this.#resize.disconnect();')
  },
  // A blur the browser sends because the cell stopped showing does not count as her leaving.
  hold: (s) => swap(s, '#onFocusout = () => {', '#onFocusout = (event) => {\n        if (!event.target.checkVisibility())\n            return;'),
  // Enter or F2 goes into a cell of several controls (or of one that keeps its keys), Escape comes out.
  inside: (s) => {
    s = swap(s, `    #targetOf(cell) {
        const controls = [...cell.querySelectorAll(CONTROLS)].filter((control) => {`, `    #controls(cell) {
        return [...cell.querySelectorAll(CONTROLS)].filter((control) => {`)
    s = swap(s, `            return !control.matches(':disabled, input[type=hidden]') && !(away && cell.contains(away));
        });
        return controls.length`, `            return !control.matches(':disabled, input[type=hidden]') && !(away && cell.contains(away));
        });
    }
    #targetOf(cell) {
        const controls = this.#controls(cell);
        return controls.length`)
    s = swap(s, '    /** Writes the role', `    #inner(cell) {
        return this.#targetOf(cell) === cell ? this.#controls(cell) : [];
    }
    /** Writes the role`)
    s = swap(s, 'const targets = new Set(grid.flat().map((cell) => this.#targetOf(cell)));', `const focus = this.getRootNode().activeElement;
        const open = this.#cell && this.#cell !== focus && this.#cell.contains(focus) ? this.#inner(this.#cell) : [];
        const targets = new Set(grid.flat().flatMap((cell) => [this.#targetOf(cell), ...this.#inner(cell)]));`)
    s = swap(s, "set(target, 'tabindex', target === stop ? '0' : '-1');", "set(target, 'tabindex', target === stop || open.includes(target) ? '0' : '-1');")
    s = swap(s, `        if (this.#cell)
            set(this.#targetOf(this.#cell), 'tabindex', '-1');
        this.#cell = grid[row][column];
        this.#at = { row, column };
        set(this.#targetOf(this.#cell), 'tabindex', '0');`, `        this.#cell = grid[row][column];
        this.#at = { row, column };
        this.#syncGrid();`)
    s = swap(s, 'this.#held = this.contains(this.getRootNode().activeElement);', 'this.#held = this.contains(this.getRootNode().activeElement);\n            this.#syncGrid();')
    return swap(s, "        if (!this.#cell || event.target !== this.#targetOf(this.#cell) || !this.hasAttribute('grid'))", `        const cell = this.#cell;
        if (cell && this.hasAttribute('grid') && !event.defaultPrevented && !event.isComposing) {
            const inner = this.#inner(cell);
            if (event.target === cell && (event.key === 'Enter' || event.key === 'F2') && inner.length) {
                event.preventDefault();
                inner[0].focus();
            }
            else if (event.key === 'Escape' && inner.includes(event.target)) {
                event.preventDefault();
                cell.focus();
            }
        }
        if (!this.#cell || event.target !== this.#targetOf(this.#cell) || !this.hasAttribute('grid'))`)
  },
}

export const serve = async (page, ...names) => {
  await page.unroute('**/components/table.js')
  if (names.length) await page.route('**/components/table.js', (route) => route.fulfill({ contentType: 'text/javascript', body: names.reduce((s, n) => patches[n](s), source()) }))
}
export const script = (page) => page.addScriptTag({ url: '/dist/components/table.js', type: 'module' })
export const ready = async (page) => { await page.waitForFunction(() => customElements.get('insufferable-table')); await page.waitForTimeout(80) }
export const keys = async (page, ...all) => { for (const key of all) { await page.keyboard.press(key); await page.waitForTimeout(40) } }
export const tabKey = (engine) => engine === 'webkit' ? 'Alt+Tab' : 'Tab'
/** The focused element, and every element with tabindex 0, through one shadow root. */
export const state = (page) => page.evaluate(() => {
  const root = document.querySelector('#host')?.shadowRoot ?? document
  const name = (e) => !e || e === document.body ? 'body' : e.getAttribute('aria-label') || e.getAttribute('name') || e.id || `${e.localName}:${e.textContent.trim().replace(/\s+/g, ' ').slice(0, 20)}`
  let active = document.activeElement
  if (active?.shadowRoot) active = active.shadowRoot.activeElement
  return { focus: name(active), stop: [...root.querySelectorAll('[tabindex="0"]')].map(name).join(' + ') }
})
