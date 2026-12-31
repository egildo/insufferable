// About the kit before phase 3. It holds in a checkout of ebcb8c5, built.
// The shell the recipe proposes, against the one shipped: the pane that holds the focus is shown over the page, Escape goes to its button,
// widening leaves the field alone, and the state set is held. Served altered; dist/ is read, never written. SHIPPED must fail where PROPOSED holds.
import { readFileSync } from 'node:fs'
import { probe } from './browser.mjs'

const url = '/specs/006-next-key/recipes/keep-this-beside-me-shell.html'
const built = readFileSync(new URL('../../../dist/components/shell.js', import.meta.url), 'utf8')
const change = (text, [from, to]) => { if (!text.includes(from)) throw new Error('shell.js no longer holds ' + from); return text.replace(from, () => to) }
export const proposed = [
  ['#internals = this.attachInternals();', `#internals = this.attachInternals();
    /** Held: WebKit forgets what is in a set that nothing holds. */
    #states = this.#internals.states;`],
  ['const states = this.#internals.states;', 'const states = this.#states;'],
  [`                set(pane, 'popover', 'auto');
                for (const button of buttons)
                    set(button, 'aria-expanded', 'false');`, `                const held = pane.matches(':focus-within');
                set(pane, 'popover', 'auto');
                if (held) pane.showPopover({ source: buttons[0] });
                for (const button of buttons) button.setAttribute('aria-expanded', String(held));
                pane.addEventListener('beforetoggle', this.#onBeforetoggle);`],
  [`                pane.removeAttribute('popover');`, `                const field = pane.matches(':popover-open:focus-within') && this.getRootNode().activeElement;
                pane.removeAttribute('popover');
                if (field && field !== this.getRootNode().activeElement) field.focus({ preventScroll: true });`],
  ['    #fit() {', `    /** A pane closed from inside, that the platform has no opener to go back to: its button. */
    #onBeforetoggle = ({ currentTarget: pane, newState }) => {
        if (newState !== 'closed' || !pane.hasAttribute('popover') || !pane.matches(':focus-within')) return;
        pane.addEventListener('toggle', () => {
            // Chromium and WebKit go on naming the hidden field until they next draw the page.
            const now = this.getRootNode().activeElement;
            if (!now || now === document.body || pane.contains(now)) this.#buttonsOf(pane)[0]?.focus();
        }, { once: true });
    };
    #fit() {`],
].reduce(change, built)

const settle = (page) => page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(done, 80)))))
const at = (page) => page.evaluate(() => {
  const a = document.activeElement, pane = document.getElementById('batch'), note = document.querySelector('textarea')
  return { focus: a === document.body ? 'body' : a.name || a.getAttribute('aria-controls') || a.type || a.localName, note: note.value, caret: note.selectionStart, pane: pane.hasAttribute('popover') ? (pane.matches(':popover-open') ? 'over' : 'closed') : pane.hidden ? 'hidden' : 'row', says: document.querySelector('.dock button').getAttribute('aria-expanded') }
})
const wide = 1200, thin = 900

await probe('the shell, shipped and proposed', async ({ page, base, see, expect, engine }) => {
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message.slice(0, 60)))
  const size = async (width) => { await page.setViewportSize({ width, height: 700 }); await settle(page) }
  const open = async (width) => {
    await size(width); await page.goto(base + url)
    await page.waitForFunction(() => ['toolbar', 'splitter', 'shell'].every((n) => customElements.get(`insufferable-${n}`)))
    await settle(page); errors.length = 0
  }
  const type = async () => { await page.focus('textarea'); await page.keyboard.type('two bruised'); await page.evaluate(() => document.querySelector('textarea').setSelectionRange(3, 3)) }
  for (const name of ['shipped', 'proposed']) {
    await page.unrouteAll()
    await page.route('**/dist/components/shell.js', (route) => route.fulfill({ contentType: 'text/javascript', body: name === 'shipped' ? built : proposed }))
    const good = name === 'proposed'

    await open(wide); await type(); await size(thin)
    let now = await at(page); see(`${name}: narrowed while typing`, now)
    expect(`${name}: narrowed while typing: focus`, now.focus, good ? 'note' : 'body')
    if (good) {
      expect('word, caret, pane, button', [now.note, now.caret, now.pane, now.says], ['two bruised', 3, 'over', 'true'])
      await page.keyboard.press('Escape'); await settle(page)
      now = await at(page); expect('Escape: focus on the button, pane closed, no error', [now.focus, now.pane, now.says, errors.splice(0)], ['batch', 'closed', 'false', []])
      await page.keyboard.press('Enter'); await settle(page)
      now = await at(page); expect('Enter opens it again, the note is there', [now.pane, now.note], ['over', 'two bruised'])
    }
    await open(wide); await type(); await size(thin); await size(wide)
    now = await at(page); expect(`${name}: narrow and wide again`, [now.focus, now.pane, now.caret], good ? ['note', 'row', 3] : ['body', 'row', 3])

    await open(thin); await page.click('.dock button'); await settle(page); await type(); errors.length = 0
    await page.evaluate(() => { window.changes = 0; document.querySelector('textarea').addEventListener('change', () => changes++) })
    await size(wide)
    see(`${name}: opened by its button, widened: change sent on the half-written note`, await page.evaluate(() => changes))
    now = await at(page); see(`${name}: opened by its button, typed in, widened`, { ...now, errors: errors.splice(0) })
    if (good) expect('  the field keeps the focus', [now.focus, now.pane, now.caret], ['note', 'row', 3])

    await open(thin); await page.click('.dock button'); await settle(page); await type(); errors.length = 0
    await page.keyboard.press('Escape'); await settle(page)
    now = await at(page); see(`${name}: opened by its button, Escape`, { focus: now.focus, pane: now.pane, errors: errors.splice(0) })

    await open(wide); await page.focus('main input'); await size(thin)
    now = await at(page); expect(`${name}: focus in the main pane, narrowed`, [now.focus, now.pane, now.says], ['search', 'closed', 'false'])

    if (good) {
      await open(wide); await type(); await size(thin)
      const box = await page.locator('main').boundingBox()
      await page.mouse.click(box.x + box.width - 30, box.y + 400); await settle(page)
      now = await at(page); expect('click in the main pane: closed, and no focus is forced', [now.focus, now.pane, now.says], ['body', 'closed', 'false'])
    }
    let missed = 0
    if (engine === 'webkit') {
      for (let i = 0; i < 40; i++) { await page.setViewportSize({ width: thin, height: 700 }); await page.goto(`${base}${url}?${i}`); await page.waitForFunction(() => document.querySelector('#batch[popover]') && customElements.get('insufferable-toolbar')); await page.click('.dock button'); await page.waitForTimeout(300); if ((await at(page)).pane !== 'over') missed++ }
      if (good) expect('overlay opened by a click, missed of 40', missed, 0); else see('shipped: overlay opened by a click, missed of 40', missed)
    }
  }

  // The page's own three lines of behaviour, on the proposed shell.
  for (const width of [wide, thin]) {
    await open(width); if (width === thin) { await page.click('.dock button'); await settle(page) }
    await type(); await page.click('[data-closes]'); await settle(page)
    const now = await at(page)
    expect(`${width}: Close inside the pane`, [now.focus, now.pane, now.says], ['batch', width === wide ? 'hidden' : 'closed', 'false'])
  }
  // An app that cancels --expand keeps the pane, and the focus is not taken from it.
  await open(wide)
  await page.evaluate(() => document.addEventListener('command', (e) => { if (e.command === '--expand') e.preventDefault() }, true))
  await type(); await page.focus('[data-closes]'); await page.keyboard.press('Enter'); await settle(page)
  expect('Close refused by the app: pane stays, focus not moved to the dock', [(await at(page)).pane, await page.evaluate(() => document.activeElement.dataset.closes)], ['row', 'batch'])

  for (const width of [wide, thin]) {
    await open(wide); await page.fill('[name=name]', ''); if (width === thin) await size(thin)
    if (width === wide) { await page.click('.dock button'); await settle(page) }
    else if ((await at(page)).pane === 'over') { await page.keyboard.press('Escape'); await settle(page) }
    await page.click('#save button'); await settle(page)
    const now = await at(page); expect(`${width}: Save with an empty required field in the closed pane`, [now.focus, ['row', 'over'].includes(now.pane), now.says], ['name', true, 'true'])
  }

  await open(wide)
  await page.evaluate(() => { window.heard = []; for (const t of ['input', 'change']) document.addEventListener(t, (e) => { if (e.target.localName === 'insufferable-splitter') heard.push(t) }) })
  const w = () => page.$eval('#batch', (p) => Math.round(p.getBoundingClientRect().width))
  const seen = [await w()]
  for (let i = 0; i < 5; i++) { await page.click('[data-by="20"]'); seen.push(await w()) }
  for (let i = 0; i < 6; i++) { await page.click('[data-by="-20"]'); seen.push(await w()) }
  see('Wider five times, Narrower six', seen)
  expect('from end to end of the range', [Math.max(...seen), Math.min(...seen)], [521, 233])
  see('heard', (await page.evaluate(() => heard)).length)
  await size(thin); await page.click('.dock button'); await settle(page)
  expect('over the page, the two buttons are not shown', await page.locator('.width').isVisible(), false)
}, { viewport: { width: wide, height: 700 } })
