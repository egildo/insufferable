// After a removal, where should the focus go? Six batches in plain HTML, then the kit's chips and worked grid,
// held containers, and a page that comes back from a server. Control: a place with nothing to press loses one row only.
import { probe } from './browser.mjs'

const places = ['next', 'name', 'cell', 'list', 'heading', 'none']

const list = (place, { dialog = false, rows = 6, only } = {}) => `
<h2 id="h">Old batches</h2>
<table id="t" aria-labelledby="h"><tbody>${Array.from({ length: rows }, (_, i) => `
  <tr id="batch-${i + 1}"><th scope="row"><a href="#open-${i + 1}">Batch ${i + 1}</a></th><td><button type="button" aria-label="Delete batch ${i + 1}">Delete</button></td></tr>`).join('')}
</tbody></table>
<p id="empty" hidden>No old batches.</p>
<form id="add"><label>New batch <input name="n"></label> <button>Add</button></form>
<dialog><form method="dialog"><p>Delete it?</p><button value="no">Cancel</button> <button value="yes">Delete</button></form></dialog>
<script>
  let removed = 0, submits = 0, asked
  const d = document.querySelector('dialog')
  add.onsubmit = (e) => { e.preventDefault(); submits++ }
  function hold(el) { el.tabIndex = -1; el.focus() }
  function remove(row) {
    const i = row.sectionRowIndex, body = row.parentElement
    row.remove(); removed++
    const next = body.rows[Math.min(i, body.rows.length - 1)]
    const place = '${place}'
    if (place === 'none') return
    if (!next) { empty.hidden = false; const only = '${only ?? ''}'; if (only === 'field') return add.n.focus(); if (only === 'sentence') return hold(empty); if (only === 'table') return hold(t); if (only === 'none') return; return hold(h) }
    if (place === 'next') next.querySelector('button').focus()
    if (place === 'name') next.querySelector('a').focus()
    if (place === 'cell') hold(next.cells[0])
    if (place === 'list') hold(t)
    if (place === 'heading') hold(h)
  }
  t.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return
    if (!${dialog}) return remove(b.closest('tr'))
    asked = b.closest('tr'); d.returnValue = ''; d.showModal()
  })
  d.addEventListener('close', () => { if (d.returnValue === 'yes') remove(asked) })
</script>`

const focused = (page) => page.evaluate(() => {
  const e = document.activeElement
  if (!e || e === document.body) return 'body'
  return `${e.tagName.toLowerCase()} "${e.getAttribute('aria-label') ?? (e.matches('table') ? e.id : e.textContent.trim().slice(0, 30))}"`
})
const settle = (page) => page.waitForTimeout(60)
const press = async (page, key) => { await page.keyboard.press(key); await settle(page) }
const gestures = {
  once: async (page, key) => press(page, key),
  twice: async (page, key) => { await press(page, key); await press(page, key) },
  held: async (page, key) => { for (let i = 0; i < 4; i++) { await page.keyboard.down(key); await settle(page) } await page.keyboard.up(key); await settle(page) },
}
const state = (page) => page.evaluate(() => ({ lost: removed, dialog: document.querySelector('dialog').open, hash: location.hash }))

await probe('put me back: rows lost by a second press and a held key', async ({ page, blank, see, expect }) => {
  const b2 = () => page.locator('[aria-label="Delete batch 2"]').focus()
  for (const mode of ['no dialog', 'dialog, from the row', 'dialog, from its Delete']) {
    const dialog = mode !== 'no dialog'
    for (const key of ['Enter', 'Space']) for (const place of places) {
      const out = []
      for (const [name, act] of Object.entries(gestures)) {
        await blank(list(place, { dialog }), { css: false })
        await b2()
        if (mode === 'dialog, from its Delete') { await press(page, 'Enter'); await page.locator('dialog [value=yes]').focus() }
        await act(page, key)
        const s = await state(page)
        out.push(`${name}: lost ${s.lost}${s.dialog ? ', dialog open' : ''}${s.hash ? `, at ${s.hash}` : ''}, focus ${await focused(page)}`)
        if (key === 'Enter' && mode === 'no dialog' && name === 'twice') expect(`${place} loses on two presses`, s.lost, place === 'next' ? 2 : 1)
      }
      see(`${mode} · ${key} · ${place}`, out.join(' | '))
    }
  }
})

await probe('put me back: presses, the last row, the only row', async ({ page, blank, see, engine }) => {
  // WebKit on a Mac leaves links out of plain Tab; Option+Tab takes them in.
  await blank(list('none'), { css: false })
  await page.locator('[aria-label="Delete batch 2"]').focus()
  await press(page, 'Shift+Tab')
  see('plain Shift+Tab from Delete batch 2 reaches', await focused(page))
  const tab = engine === 'webkit' ? 'Alt+Tab' : 'Tab'
  const reach = async (selector) => {
    for (let n = 0; n <= 20; n++) {
      const at = await page.evaluate((s) => {
        const t = document.querySelector(s), a = document.activeElement
        return a === t ? 'there' : a !== document.body && a.compareDocumentPosition(t) & Node.DOCUMENT_POSITION_PRECEDING && !(a.compareDocumentPosition(t) & Node.DOCUMENT_POSITION_CONTAINED_BY) ? 'back' : 'on'
      }, selector)
      if (at === 'there') return n
      await press(page, at === 'back' ? `Shift+${tab}` : tab)
    }
    return 'not reached'
  }
  for (const place of places) {
    await blank(list(place), { css: false })
    await page.locator('[aria-label="Delete batch 2"]').focus()
    const steps = []
    for (const n of [2, 3, 4]) { steps.push(await reach(`[aria-label="Delete batch ${n}"]`)); await press(page, 'Enter'); steps.push('Enter') }
    steps.push(await reach('#batch-5 a'))
    const total = steps.reduce((sum, s) => sum + (s === 'Enter' ? 1 : s), 0)
    await blank(list(place), { css: false })
    await page.locator('[aria-label="Delete batch 2"]').focus()
    await press(page, 'Enter')
    const landed = await focused(page)
    const tree = landed === 'body' ? 'none' : (await page.locator(':focus').ariaSnapshot()).split('\n')[0]
    const read = 1 + await reach('#batch-3 a')
    see(place, { clearThree: total, steps: steps.join(' '), readName: read, landed, tree })
  }
  for (const place of places) {
    await blank(list(place), { css: false })
    await page.locator('[aria-label="Delete batch 6"]').focus()
    await press(page, 'Enter')
    const at = await focused(page)
    await press(page, tab)
    see(`last row · ${place}`, `${at}, then Tab: ${await focused(page)}`)
  }
  for (const only of ['heading', 'table', 'field', 'sentence', 'none']) {
    await blank(list('next', { rows: 1, only }), { css: false })
    await page.locator('[aria-label="Delete batch 1"]').focus()
    await press(page, 'Enter')
    const at = await focused(page)
    const tree = at === 'body' ? 'none' : (await page.locator(':focus').ariaSnapshot()).split('\n')[0]
    await press(page, 'Enter'); await press(page, 'Enter')
    const submits = await page.evaluate(() => submits)
    await press(page, tab)
    see(`only row · ${only}`, { at, tree, submitsAfterTwoMoreEnters: submits, tabThenGoesTo: await focused(page) })
  }
})

const look = (page) => page.evaluate(() => {
  const e = document.activeElement
  if (e === document.body) return 'body, nothing'
  const s = getComputedStyle(e)
  return `focus-visible ${e.matches(':focus-visible')}, outline ${s.outlineStyle} ${s.outlineWidth} ${s.outlineColor}, shadow ${s.boxShadow}`
})

await probe('put me back: what shows', async ({ page, blank, see, engine }) => {
  const tab = engine === 'webkit' ? 'Alt+Tab' : 'Tab'
  for (const css of [true, false]) for (const place of places) {
    await blank(list(place), { css })
    await page.locator('[aria-label="Delete batch 1"]').focus()
    await press(page, tab); await press(page, `Shift+${tab}`)
    await press(page, 'Enter')
    const keys = await look(page)
    await blank(list(place), { css })
    await page.locator('[aria-label="Delete batch 1"]').click(); await settle(page)
    see(`${css ? 'kit' : 'plain'} · ${place}`, `after Enter: ${keys} || after a click: ${await look(page)}`)
  }
})

const box = `<p><button id="before">Before</button></p>
<div id="c" role="group" aria-label="Results"><p><button id="one">One</button></p><p id="words">Words between the two buttons.</p><p><button id="two">Two</button></p></div>
<button id="after">After</button>`

await probe('put me back: a held container', async ({ page, blank, see, expect, engine }) => {
  const tab = engine === 'webkit' ? 'Alt+Tab' : 'Tab'
  const at = () => page.evaluate(() => `${document.activeElement === document.body ? 'body' : document.activeElement.id}${document.getElementById('c').hasAttribute('tabindex') ? ' (attribute on)' : ''}`)
  for (const css of [true, false]) {
    await blank(box, { css })
    await page.locator('#before').focus(); await press(page, tab)
    await page.evaluate(() => { c.tabIndex = -1; c.focus() })
    see(`${css ? 'kit' : 'plain'} · focused container shows`, await look(page))
    await press(page, tab)
    expect('next Tab goes inside', await page.evaluate(() => document.activeElement.id), 'one')
  }
  for (const mode of ['never given', 'kept', 'taken at blur']) {
    await blank(box, { css: false })
    if (mode !== 'never given') await page.evaluate((taken) => { c.tabIndex = -1; if (taken) c.addEventListener('blur', () => c.removeAttribute('tabindex'), { once: true }); c.focus() }, mode === 'taken at blur')
    await page.locator('#after').click() // leaves the container
    await page.locator('#words').click(); await settle(page)
    const clicked = await at()
    const ring = await look(page)
    await press(page, tab)
    see(`${mode} · click on the words`, `focus ${clicked}; ${ring}; Tab: ${await at()}`)
  }
})

const server = (kind) => `<p><a href="#top">A link at the top</a></p><table><tbody>${[1, 2, 4, 5].map((n) => `
<tr id="batch-${n}"${kind === 'row tabindex' ? ' tabindex="-1"' : ''}><th><a href="/x${n}">Batch ${n}</a></th><td><button${kind.startsWith('autofocus') && n === 4 ? ' autofocus' : ''} aria-label="Delete batch ${n}">Delete</button></td></tr>`).join('')}</tbody></table>`

await probe('put me back: a page back from the server, no script', async ({ page, blank, see, engine }) => {
  const tab = engine === 'webkit' ? 'Alt+Tab' : 'Tab'
  for (const [kind, hash] of [['fragment', '#batch-4'], ['row tabindex', '#batch-4'], ['autofocus', ''], ['autofocus and fragment', '#batch-4'], ['neither', '']]) {
    await page.route('**/back.html', (route) => route.fulfill({ contentType: 'text/html', body: `<!doctype html><html lang="en"><title>p</title><link rel="stylesheet" href="/dist/insufferable.css">${server(kind)}` }))
    await blank(`<a href="/back.html${hash}">Delete batch 3</a>`)
    await page.locator('a').focus(); await page.keyboard.press('Enter')
    await page.waitForURL('**/back.html*'); await page.waitForTimeout(300)
    const at = await focused(page)
    const shows = await look(page)
    await press(page, tab)
    see(kind, `focus on load: ${at}; ${shows}; then Tab: ${await focused(page)}`)
    await page.unroute('**/back.html')
  }
})

await probe('put me back: the kit as its pages move the focus', async ({ page, base, see }) => {
  const count = (s) => page.locator(s).count()
  for (const [what, url, start, rows] of [
    ['chips', '/dev/chips.html', '#heard button >> nth=0', '#heard li'],
    ['worked grid', '/dev/table.html', '#worked tbody button >> nth=1', '#worked tbody tr'],
  ]) for (const key of ['Enter', 'Space']) {
    const out = []
    for (const [name, act] of Object.entries(gestures)) {
      await page.goto(base + url); await page.waitForTimeout(300)
      const had = await count(rows)
      await page.locator(start).focus()
      await act(page, key)
      out.push(`${name}: lost ${had - await count(rows)} of ${had}, focus ${await focused(page)}`)
    }
    see(`${what} · ${key}`, out.join(' | '))
  }
})
