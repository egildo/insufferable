// Words a script wrote over: the focus after Theirs, variants of execCommand, and three ways for an app's own way back to treat undo.
import { probe } from './browser.mjs'

const undo = 'Meta+z', redo = 'Meta+Shift+z'

await probe('overwritten: fields', async ({ page, base, engine, blank, see, expect }) => {
  const k = page.keyboard
  const only = process.env.ONLY?.split(',') ?? ['1', '2', '3']

  // 1. where the focus and the caret are after the notice's answers
  if (only.includes('1')) for (const [name, url] of [['properties', '/dev/properties.html'], ['studio', '/dev/studio.html']]) {
    for (const answer of ['Theirs', 'Yours']) for (const way of ['Space', 'pointer']) {
      await page.goto(base + url)
      const field = page.locator('#amount'), button = page.locator('#amount-conflict').getByRole('radio', { name: new RegExp(`^${answer}`) })
      try { await field.waitFor({ timeout: 8000 }); await page.waitForTimeout(400) } catch { see(`1 ${name}`, 'did not start'); continue }
      await field.click(); await k.press('Meta+a'); await k.type('1405,0')
      if (way === 'Space') { await button.focus(); await k.press('Space') } else await button.click()
      await page.waitForTimeout(100)
      const now = await page.evaluate(() => {
        let at = document.activeElement
        while (at?.shadowRoot?.activeElement) at = at.shadowRoot.activeElement
        const f = document.querySelector('#amount') ?? document.getElementById('studio').shadowRoot.getElementById('amount')
        return { focus: at.id || at.localName, value: f.value, selection: `${f.selectionStart}-${f.selectionEnd} of ${f.value.length}`, notice: !!(f.getRootNode().getElementById('amount-conflict')) }
      })
      see(`1 ${name} ${answer} by ${way}`, now)
      // The studio's script does not start in WebKit: there the two answers fill nothing.
      const starts = name === 'properties' || engine !== 'webkit', taken = starts && answer === 'Theirs'
      expect('  her words are kept, the notice stays', [now.value.startsWith('1405,0'), now.notice], [!taken, true])
      // The radio button stays, and the focus with it. WebKit does not focus one on a click: it goes to the body, or to the studio's pane.
      expect('  focus', now.focus, engine === 'webkit' && way === 'pointer' ? (name === 'studio' ? 'rules' : 'body') : 'input')
    }
  }

  // 2. execCommand: does any variant give 1405,0 and then 130,72?
  const write = (how) => page.evaluate((how) => {
    const f = document.getElementById('a'); f.focus(); f.select()
    if (how === 'delete then insertText') document.execCommand('delete')
    document.execCommand('insertText', false, '131,04')
  }, how)
  const variants = {
    'none (no write: control)': {},
    'focus, select, insertText': {},
    'blur and focus first': { before: () => page.evaluate(() => { const f = document.getElementById('a'); f.blur(); f.focus() }) },
    'two second pause first': { before: () => page.waitForTimeout(2000) },
    'caret moved first (ArrowLeft x2)': { before: async () => { await k.press('ArrowLeft'); await k.press('ArrowLeft') } },
    'clicked in another field and back': { before: async () => { await page.click('#b'); await page.click('#a') } },
    'delete then insertText': {},
    'written from a real click on a button': { click: true },
    'typed in two goes (pause 2s)': { two: () => page.waitForTimeout(2000) },
    'typed in two goes (blur, focus)': { two: () => page.evaluate(() => { const f = document.getElementById('a'); f.blur(); f.focus() }) },
    'typed in two goes (caret Home, End)': { two: async () => { await k.press('ArrowLeft'); await k.press('ArrowRight') } },
  }
  const run = async (tag, name, v) => {
    await blank(`<${tag} id="a">${tag === 'textarea' ? '130,72</textarea>' : ''} <input id="b"> <button id="t">Take theirs</button>`)
    if (tag === 'input') await page.evaluate(() => { document.getElementById('a').defaultValue = '130,72' })
    await page.click('#a'); await k.press('Meta+a')
    if (v.two) { await k.type('140'); await v.two(); await k.type('5,0') } else await k.type('1405,0')
    await v.before?.()
    if (name.startsWith('none')) {} else if (v.click) {
      await page.evaluate(() => document.getElementById('t').addEventListener('click', () => { const f = document.getElementById('a'); f.focus(); f.select(); document.execCommand('insertText', false, '131,04') }))
      await page.click('#t')
    } else await write(name)
    const got = [await page.inputValue('#a')]
    for (let i = 0; i < 4; i++) { await k.press(undo); got.push(await page.inputValue('#a')) }
    return got.join(' > ')
  }
  if (only.includes('2')) for (const tag of ['input', 'textarea']) for (const [name, v] of Object.entries(variants)) {
    const seen = []
    for (let n = 0; n < 3; n++) seen.push(await run(tag, name, v))
    see(`2 ${tag}: ${name}`, [...new Set(seen)].length === 1 ? `x3 ${seen[0]}` : seen)
    if (name.startsWith('none')) { expect('  CONTROL one undo goes back to the first figure', seen.every((s) => s.startsWith('1405,0 > 130,72')), true); continue }
    const first = engine === 'webkit' ? '130,72' : engine === 'firefox' && name.startsWith('delete') ? '' : '1405,0'
    expect('  the first undo, three times', seen.map((s) => s.split(' > ')[1]), [first, first, first])
  }

  // 3. the app's own way back
  if (only.includes('3')) for (const way of ['leave alone', 'cancel history', 'cancel until typed', 'replace the field']) {
    await blank('<label for="b">other</label> <input id="b"> <label for="a">importo</label> <input id="a" value="130,72"> <button id="put">Put mine back</button>')
    await page.click('#b'); await k.type('bravo')
    await page.click('#a'); await k.press('Meta+a'); await k.type('1405,0')
    await page.evaluate((way) => {
      let f = document.getElementById('a')
      const kept = f.value
      const put = (value) => {
        if (way !== 'replace the field') { f.value = value; return }
        const fresh = f.cloneNode(); fresh.value = value; f.replaceWith(fresh); f = fresh; guard()
      }
      let typed = false
      const guard = () => {
        if (way.startsWith('cancel')) f.addEventListener('beforeinput', (e) => { if (/^history/.test(e.inputType) && !(way === 'cancel until typed' && typed)) e.preventDefault() })
        f.addEventListener('input', (e) => { if (!/^history/.test(e.inputType)) typed = true })
      }
      put('131,04'); if (way !== 'replace the field') guard()
      document.getElementById('put').onclick = () => { put(kept); f.focus() }
    }, way)
    await page.focus('#a')
    const rows = []
    const snap = async (label) => rows.push(`${label} ${await page.evaluate(() => `${document.getElementById('a').value}/${document.getElementById('b').value}${document.activeElement.id === 'a' ? '' : ' @' + (document.activeElement.id || 'body')}`)}`)
    await snap('written')
    for (const [label, key] of [['undo', undo], ['undo', undo], ['redo', redo]]) { await k.press(key); await snap(label) }
    await page.focus('#a'); await k.press('End'); await k.type('x'); await snap('typed x')
    for (const n of [1, 2, 3]) { await k.press(undo); await snap(`undo${n}`) }
    await k.press(redo); await snap('redo')
    await page.click('#put'); await snap('put mine back')
    await k.press(undo); await snap('undo')
    await k.press(redo); await snap('redo')
    see(`3 ${way}`, rows.join(' | '))
    expect('  a later letter can be undone', rows.some((r) => r.startsWith('undo1 131,04/')), way !== 'cancel history')
    if (['leave alone', 'replace the field'].includes(way)) expect('  undo leaves the other field alone', rows.every((r) => r.includes('/bravo')), engine === 'firefox')
  }
})
