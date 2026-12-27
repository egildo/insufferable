// Tabs: modified keys, a key already cancelled, the type of a tab, ids made from a position, an unavailable tab.
// Each case runs on dist/components/tabs.js as shipped and on a copy patched here and served with page.route; nothing on disk is changed.
// If the kit takes a patch, the "shipped" lines that state the fault FAIL, and can be turned round.
import { readFileSync } from 'node:fs'
import { probe } from './browser.mjs'

const shipped = readFileSync(new URL('../../../dist/components/tabs.js', import.meta.url), 'utf8')
const swap = (text, from, to) => { if (!from.test(text)) throw new Error(`patch misses ${from}`); return text.replace(from, to) }
const patches = {
  modified: (s) => swap(s, /#onKeydown = \(event\) => \{/, '$&\n        if (event.altKey || event.ctrlKey || event.metaKey) return;'),
  taken: (s) => swap(s, /#onKeydown = \(event\) => \{/, '$&\n        if (event.defaultPrevented) return;'),
  type: (s) => swap(s, /set\(tab, 'role', 'tab'\);/, "$&\n            if (!tab.hasAttribute('type')) tab.setAttribute('type', 'button');"),
  ids: (s) => swap(swap(s, /let count = 0;/, '$&\nlet minted = 0;'), /-tab-\$\{index\}/, '-tab-${++minted}'),
  unavailable: (s) => {
    s = swap(s, /const stop = enabled\[selected\][^\n]*\n/, "const reachable = tabs.map((tab) => !tab.disabled);\n        const stop = reachable[selected] ? selected : enabled.includes(true) ? enabled.indexOf(true) : reachable.indexOf(true);\n")
    s = swap(s, /nextIndex\(event\.key, current, tabs\.map\(isEnabled\)/, 'nextIndex(event.key, current, tabs.map((tab) => !tab.disabled)')
    return swap(s, /tabs\[next\]\.click\(\);/, 'if (isEnabled(tabs[next])) tabs[next].click();')
  },
}
const script = '<script type="module" src="/dist/components/tabs.js"></script>'
const strip = (tabs, id = 's', extra = '') => `<insufferable-tabs id="${id}" aria-label="${id}" ${extra}>${tabs}</insufferable-tabs>`
const tab = (name, attrs = '') => `<button aria-controls="p-${name}" ${attrs}>${name}</button>`
const panels = (...names) => names.map((n) => `<div id="p-${n}">${n} panel</div>`).join('')

await probe('tabs', async ({ page, base, engine, blank, see, expect }) => {
  const serve = async (names) => {
    await page.unrouteAll()
    if (names.length) await page.route('**/dist/components/tabs.js', (r) => r.fulfill({ contentType: 'text/javascript', body: names.reduce((s, n) => patches[n](s), shipped) }))
  }
  const ready = () => page.waitForFunction(() => customElements.get('insufferable-tabs'))
  const listen = () => page.evaluate(() => {
    window.sent = []; window.submits = []
    addEventListener('command', (e) => window.sent.push(e.source.textContent), true)
    addEventListener('keydown', (e) => { window.last = e }, true)
    addEventListener('submit', (e) => { e.preventDefault(); window.submits.push(e.submitter?.textContent ?? null) }, true)
  })
  const open = async (html) => { await page.goto('about:blank'); await blank(html); if (html.includes('<script')) await ready(); await listen() }
  const focusOn = (name) => page.locator('button', { hasText: new RegExp(`^${name}$`) }).focus()
  const state = () => page.evaluate(() => ({
    focus: document.activeElement === document.body ? 'body' : document.activeElement.textContent,
    selected: [...document.querySelectorAll('[aria-selected=true]')].map((t) => t.textContent).join() || 'none',
    panel: [...document.querySelectorAll('[role=tabpanel]')].filter((p) => !p.hidden).map((p) => p.id.slice(2)).join() || 'none',
    tabindex: [...document.querySelectorAll('[role=tab]')].map((t) => t.tabIndex).join(' '),
    sent: window.sent.splice(0).join() || '-',
  }))

  // 1. Modified keys, from the middle tab of three.
  const three = script + strip(tab('A') + tab('B', 'aria-selected="true"') + tab('C')) + panels('A', 'B', 'C')
  for (const [name, list] of [['shipped', []], ['patched', ['modified']]]) {
    await serve(list)
    const table = {}
    for (const mod of ['Alt', 'Control', 'Meta', 'Shift']) for (const key of ['ArrowLeft', 'ArrowRight', 'Home', 'End']) {
      await open(three); await focusOn('B')
      await page.keyboard.press(`${mod}+${key}`); await page.waitForTimeout(250)
      table[`${mod}+${key}`] = page.url().endsWith('blank.html')
        ? await page.evaluate(() => `${window.last.defaultPrevented ? 'cancelled' : 'left'} ${document.querySelector('[aria-selected=true]').textContent}`)
        : 'page went back'
    }
    see(`1 ${name}`, table)
    const chosen = Object.entries(table).filter(([k, v]) => !k.startsWith('Shift') && v.startsWith('cancelled'))
    expect(`1 ${name}: Alt, Control, Meta cancelled`, chosen.length, name === 'shipped' ? 12 : 0)
    expect(`1 ${name}: Shift+ArrowRight`, table['Shift+ArrowRight'], 'cancelled C')
    for (const [dir, want] of [['ltr', ['C', 'B', 'A', 'C']], ['rtl', ['A', 'B', 'A', 'C']]]) {
      await open(`<div dir="${dir}">${three}</div>`); await focusOn('B')
      const got = []
      for (const key of ['ArrowRight', 'ArrowLeft', 'Home', 'End']) { await page.keyboard.press(key); got.push((await state()).selected) }
      expect(`1 ${name}: plain keys ${dir}`, got, want)
    }
  }

  // 2. A key someone else has cancelled.
  for (const [name, list] of [['shipped', []], ['patched', ['taken']]]) {
    await serve(list)
    for (const where of ['capture on document', 'on the tab itself', 'nobody']) {
      await open(three)
      await page.evaluate((where) => {
        const cancel = (e) => { if (e.key === 'ArrowRight') e.preventDefault() }
        if (where === 'capture on document') document.addEventListener('keydown', cancel, true)
        if (where === 'on the tab itself') document.querySelectorAll('[role=tab]')[1].addEventListener('keydown', cancel)
      }, where)
      await focusOn('B'); await page.keyboard.press('ArrowRight')
      expect(`2 ${name}, ${where}: selected`, (await state()).selected, name === 'patched' && where !== 'nobody' ? 'B' : 'C')
    }
  }

  // 3. The type, in a form.
  const form = (attrs, loaded) => `${loaded ? script : ''}<form><input name="q" aria-label="q">${strip(tab('A', attrs) + tab('B', attrs))}<button>Save</button></form>${panels('A', 'B')}`
  for (const [name, list] of [['shipped', []], ['patched', ['type']]]) {
    await serve(list)
    for (const [label, attrs] of [['no type', ''], ['type=button', 'type="button"'], ['type=submit', 'type="submit"']]) {
      const got = {}
      for (const loaded of [false, true]) {
        await open(form(attrs, loaded))
        await page.getByRole(loaded ? 'tab' : 'button', { name: 'B' }).click()
        const press = await page.evaluate(() => ({ submits: window.submits.splice(0), sent: window.sent.splice(0), B: document.querySelectorAll('button')[1].getAttribute('aria-selected') }))
        await page.locator('input').press('Enter')
        got[loaded ? 'after script' : 'before script'] = { press, enter: await page.evaluate(() => window.submits.splice(0)) }
      }
      see(`3 ${name}, ${label}`, got)
      const after = got['after script']
      const works = label === 'type=button' || (name === 'patched' && label === 'no type')
      expect(`3 ${name}, ${label}: after script, click submits / sends / selects`, [after.press.submits.length, after.press.sent.length, after.press.B], works ? [0, 1, 'true'] : [label === 'type=submit' ? 1 : 0, 0, 'false'])
      expect(`3 ${name}, ${label}: before script, click submits`, got['before script'].press.submits.length, label === 'type=button' ? 0 : 1)
      // Firefox alone still takes a type-less tab with a command for the form's default button, and Enter then does nothing.
      expect(`3 ${name}, ${label}: Enter in the field, submitter`, after.enter, label === 'type=submit' ? ['A'] : !works && engine === 'firefox' ? [] : ['Save'])
    }
  }

  // 4. Ids.
  const ids = () => page.evaluate(() => {
    const tabs = [...document.querySelectorAll('[role=tab]')]
    return {
      ids: tabs.map((t) => `${t.textContent}=${t.id}`),
      repeated: tabs.map((t) => t.id).filter((id, i, all) => all.indexOf(id) !== i),
      wrong: [...document.querySelectorAll('[role=tabpanel]')].filter((p) => document.getElementById(p.getAttribute('aria-labelledby'))?.textContent !== p.id.slice(2)).map((p) => `${p.id} named ${document.getElementById(p.getAttribute('aria-labelledby'))?.textContent}`),
    }
  })
  const two = script + strip(tab('A') + tab('B'), 'one') + strip(tab('X') + tab('Mine', 'id="authored"'), 'two') + panels('A', 'B', 'X', 'Mine', 'N', 'M')
  const moves = {
    'a tab put in front': () => { const b = document.createElement('button'); b.textContent = 'N'; b.setAttribute('aria-controls', 'p-N'); one.prepend(b) },
    'the first replaced': () => { const b = document.createElement('button'); b.textContent = 'N'; b.setAttribute('aria-controls', 'p-N'); one.firstElementChild.replaceWith(b) },
    'B moved to the other strip, then a tab added': () => { two.append(one.children[1]); const b = document.createElement('button'); b.textContent = 'N'; b.setAttribute('aria-controls', 'p-N'); one.append(b) },
  }
  for (const [name, list] of [['shipped', []], ['patched', ['ids']]]) {
    await serve(list)
    for (const [move, change] of Object.entries(moves)) {
      await open(two); await page.evaluate(change); await page.waitForTimeout(100)
      const got = await ids(); see(`4 ${name}, ${move}`, got)
      const faulty = name === 'shipped' && move !== 'the first replaced'
      expect(`4 ${name}, ${move}: an id repeats`, got.repeated.length > 0, faulty)
      expect(`4 ${name}, ${move}: authored id stays`, got.ids.includes('Mine=authored'), true)
    }
  }

  // 5. An unavailable tab.
  const off = (which, selected, attr = 'aria-disabled="true"') => script + '<button>before</button>' + strip(['A', 'B', 'Plum', 'D'].map((n) => tab(n, `${which.includes(n) ? attr : ''} ${n === selected ? 'aria-selected="true"' : ''}`)).join('')) + panels('A', 'B', 'Plum', 'D') + '<button>after</button>'
  const walk = async (label, keys) => {
    const rows = [`start ${JSON.stringify(await state())}`]
    for (const key of keys) { await page.keyboard.press(key); rows.push(`${key} ${JSON.stringify(await state())}`) }
    see(label, '\n    ' + rows.join('\n    '))
  }
  const tabFrom = async (label, setup) => {
    const got = {}
    for (const key of ['Tab', 'Shift+Tab']) { await setup(); await page.keyboard.press(key); got[key] = (await state()).focus }
    see(label, got); return got
  }
  for (const [name, list] of [['shipped', []], ['patched', ['unavailable']]]) {
    await serve(list)
    await open(off(['Plum'], 'B')); await focusOn('B')
    await walk(`5 ${name}, aria-disabled Plum`, ['ArrowRight', 'ArrowRight', 'ArrowLeft', 'ArrowLeft', 'End', 'ArrowLeft', 'Home'])
    if (name === 'patched') {
      for (const [sel, from, key] of [['B', 'B', 'ArrowRight'], ['D', 'D', 'ArrowLeft']]) {
        const got = await tabFrom(`5 ${name}, from refused Plum, ${sel} selected`, async () => { await open(off(['Plum'], sel)); await focusOn(from); await page.keyboard.press(key) })
        see('  extra stop on the selected tab', Object.entries(got).filter(([, v]) => v === sel).map(([k]) => k))
      }
      await open(off(['Plum'], 'B')); await focusOn('B'); await page.keyboard.press('ArrowRight'); await state()
      await page.keyboard.press('Enter'); await page.keyboard.press('Space')
      expect('5 patched, Enter and Space on refused: sent, selected', await state().then((s) => [s.sent, s.selected]), ['Plum,Plum', 'B'])
      see('5 patched, ring on refused tab', await page.evaluate(() => { const s = getComputedStyle(document.activeElement); return [document.activeElement.matches(':focus-visible'), s.outlineStyle, s.outlineColor, s.color] }))
    }
    await open(off(['Plum'], 'B', 'disabled')); await focusOn('B'); await page.keyboard.press('ArrowRight')
    expect(`5 ${name}, disabled Plum is passed over`, (await state()).focus, 'D')
    await open(off(['Plum'], 'B')); await focusOn('B'); await page.keyboard.press('ArrowRight')
    expect(`5 ${name}, aria-disabled Plum: focus, selected, sent`, await state().then((s) => [s.focus, s.selected, s.sent]), name === 'patched' ? ['Plum', 'B', '-'] : ['D', 'D', 'D'])
    await open(off(['B'], 'B'))
    const sel = await state(); see(`5 ${name}, selected tab unavailable`, sel)
    await page.getByRole('button', { name: 'before' }).focus(); await page.keyboard.press('Tab')
    expect(`5 ${name}, Tab into a strip whose selected tab is unavailable`, (await state()).focus, name === 'patched' ? 'B' : 'A')
    await walk(`5 ${name}, away from it and back`, ['ArrowRight', 'ArrowLeft'])
    for (const [label, attr] of [['aria-disabled', 'aria-disabled="true"'], ['disabled', 'disabled']]) for (const chosen of [null, 'B']) {
      await open(off(['A', 'B', 'Plum', 'D'], chosen, attr))
      see(`5 ${name}, all ${label}, ${chosen ?? 'none'} marked`, await state())
    }
  }

  // 5, compared with the app's own refusal in dev/tabs.html.
  for (const list of [[], ['unavailable']]) {
    await serve(list)
    await page.goto(`${base}/dev/tabs.html`); await ready(); await listen()
    await page.locator('#moss > [value=star]').focus()
    await page.keyboard.press('ArrowRight'); await state()
    await page.locator('#moss > [value=star]').focus(); await page.keyboard.press('ArrowRight')
    const s = await page.evaluate(() => ({ focus: document.activeElement.textContent, tabindex: [...document.querySelectorAll('#moss > button')].map((t) => t.tabIndex).join(' '), selected: document.querySelector('#moss [aria-selected=true]').textContent, sent: window.sent.join() }))
    see(`5 Lichen ${list[0] ?? 'shipped'}`, s)
    expect(`5 Lichen ${list[0] ?? 'shipped'}: focus stays, Peat or Star selected`, [s.focus, s.selected !== 'Lichen'], ['Lichen', true])
    await tabFrom('  Tab from Lichen', async () => { await page.locator('#moss > [value=star]').focus(); await page.keyboard.press('ArrowRight') })
  }

  // All patches together: the served copy still passes plain keys.
  await serve(Object.keys(patches))
  await open(three); await focusOn('B'); await page.keyboard.press('ArrowRight')
  expect('all patches together, plain Right', (await state()).selected, 'C')
}, { viewport: { width: 600, height: 700 } })
