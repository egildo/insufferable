// The combobox's keys, on the shipped module and on patched copies of src/ built from the patches in notes/elements/.
// core = combobox-keys.patch; full = core + combobox-keys-escape.patch; auto = full + combobox-keys-autoopen.patch.
// Each case states what the shipped file does and what the patched one does, so a repair that was no fault cannot pass.
// Composition: Chromium by its debugging protocol; Firefox and WebKit only with made-up keys.
import { execFileSync } from 'node:child_process'
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { stripTypeScriptTypes } from 'node:module'
import { fileURLToPath } from 'node:url'
import { probe } from './browser.mjs'

const at = (path) => fileURLToPath(new URL(path, import.meta.url))
const build = (...patches) => {
  const dir = mkdtempSync(join(tmpdir(), 'combobox-keys-'))
  for (const d of ['src/components', 'test']) mkdirSync(join(dir, d), { recursive: true })
  for (const f of ['src/keys.ts', 'src/components/combobox.ts', 'test/keys.test.ts']) cpSync(at(`../../../${f}`), join(dir, f))
  for (const p of patches) execFileSync('git', ['apply', at(`../notes/elements/${p}.patch`)], { cwd: dir })
  const js = (f) => stripTypeScriptTypes(readFileSync(join(dir, f), 'utf8')).replace('../keys.ts', '../keys.js')
  const out = { 'components/combobox.js': js('src/components/combobox.ts'), 'keys.js': js('src/keys.ts') }
  rmSync(dir, { recursive: true })
  return out
}
const variants = { shipped: null, core: build('combobox-keys'), full: build('combobox-keys', 'combobox-keys-escape'), auto: build('combobox-keys', 'combobox-keys-escape', 'combobox-keys-autoopen') }

const recipe = readFileSync(at('../recipes/one-you-never-stocked.md'), 'utf8')
const blocks = [...recipe.matchAll(/```html\n([\s\S]*?)```/g)].map(([, c]) => c.replaceAll('/node_modules/insufferable/', '/'))
const pick = (word) => blocks.find((b) => b.includes(word))
const kit = pick('Until the element leaves'), late = pick('Still looking'), chips = pick('as-chips')
const guard = kit.match(/<script>[\s\S]*<\/script>/)[0], head = kit.match(/^[\s\S]*?<\/script>/)[0].replace(guard, '')

const hear = `<script>window.sent = []; window.heard = []; window.errors = 0; addEventListener('error', () => errors++)
  document.addEventListener('submit', (e) => { e.preventDefault(); sent.push([...new FormData(e.target)].map(([, v]) => v).join()) })
  for (const t of ['input', 'change']) document.addEventListener(t, (e) => heard.push(t))
  addEventListener('keydown', (e) => { window.prevented = e.defaultPrevented })</script>`
const mod = '<script type="module" src="/dist/components/combobox.js"></script>'
const opts = (list) => list.map((v) => v.startsWith('-') ? `<option value="${v.slice(1)}" disabled>` : `<option value="${v}">`).join('')
const plain = (list = ['Champion', 'Chinese quince'], attrs = 'filter="none" results="{n}" empty="None"', field = '') =>
  `<form id="f"><insufferable-combobox ${attrs}><label>Fruit <input id="i" name="i" list="v" ${field}></label><datalist id="v">${opts(list)}</datalist></insufferable-combobox><p id="away">Elsewhere</p><button>Send</button></form>`

// What Tabularius does round the element, in its own shape: runFind rewrites the datalist, change goes somewhere only when untrusted.
const tabularius = (pane) => `<aside id="tree" ${pane} aria-label="Tree"><insufferable-combobox filter="none" results="{n} results">
    <input id="find" type="search" list="hits" aria-label="Find"><datalist id="hits"></datalist></insufferable-combobox></aside><button id="o">Other</button>
  <script>
    const field = document.getElementById('find')
    let turn = 0, rows; const record = new Promise((ok) => { window.arrive = () => ok(['docs/map.md', 'docs/notes.md', 'src/app.js']) }); window.went = []
    const option = (value, label, disabled) => Object.assign(document.createElement('option'), { value, label, disabled })
    async function runFind(text) {
      const mine = ++turn, list = hits, say = (label) => option('', label, true)
      list.parentElement.removeAttribute('empty')
      if (!text.trim()) return list.replaceChildren()
      list.parentElement.setAttribute('empty', 'No name, hash or size matches')
      if (!rows) list.replaceChildren(say('Reading the record…'))
      const found = rows ?? (rows = undefined, await record)
      rows = found
      if (mine !== turn) return
      const match = found.filter((p) => p.includes(text))
      list.replaceChildren(...(match.length > 1 ? [say('The first 2 of ' + match.length + ' matches')] : []), ...match.slice(0, 2).map((p) => option(p, p + ' · 1 kB')))
    }
    field.addEventListener('input', (e) => runFind(e.target.value))
    field.addEventListener('change', (e) => { if (e.isTrusted) return; went.push(e.target.value); e.target.value = ''; runFind('') })
  </script>`

await probe('combobox keys', async ({ page, blank, engine, see, expect }) => {
  let variant = 'shipped'
  await page.route(/\/dist\/(components\/combobox|keys)\.js$/, (route) => {
    const code = variants[variant]?.[route.request().url().split('/dist/')[1]]
    return code ? route.fulfill({ contentType: 'text/javascript', body: code }) : route.continue()
  })
  const press = async (...keys) => { for (const k of keys) await page.keyboard.press(k) }
  const open = async (html, script = mod) => {
    await blank(hear + html + script)
    if (script) await page.waitForFunction(() => customElements.get('insufferable-combobox'))
  }
  const start = async (typed = 'ch', keys = [], html = plain(), script = mod) => {
    await open(html, script); const field = await page.$('#i, #find, #variety, .chips ~ insufferable-combobox input'); await field.focus(); await page.keyboard.type(typed); await press(...keys)
  }
  const tick = () => page.waitForTimeout(40)
  const reply = async (list, id = 'v') => { await page.evaluate(([id, html]) => { document.getElementById(id).innerHTML = html }, [id, opts(list)]); await tick() }
  const shut = () => page.evaluate(() => !document.querySelector('[role=listbox]').matches(':popover-open'))
  const isOpen = async () => !(await shut())
  const reached = () => page.evaluate(() => document.getElementById(document.querySelector('[role=combobox]').getAttribute('aria-activedescendant'))?.textContent ?? null)
  const value = () => page.evaluate(() => document.querySelector('#i, #find, #variety').value)
  const sent = () => page.evaluate(() => sent.splice(0))
  const enter = async () => { await press('Enter'); return [await value(), await sent()] }
  // A made-up key, for the engines that no test can drive an input method in.
  const made = (init) => page.evaluate((init) => {
    const event = new KeyboardEvent('keydown', { bubbles: true, cancelable: true, ...init })
    if (init.keyCode) Object.defineProperty(event, 'keyCode', { value: init.keyCode })
    document.activeElement.dispatchEvent(event)
  }, init)
  const clickAway = async (selector) => { const b = await page.locator(selector).boundingBox(); await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2) }

  // [name, run, shipped, patched, core (when it differs from patched)]
  async function cases(list, names = ['shipped', 'full', 'core']) {
    for (const [name, run, was, now, core = now] of list) {
      const want = { shipped: was, full: now, core }
      for (variant of names) {
        try { expect(`${name} [${variant}]`, await run(), want[variant]) } catch (error) { expect(`${name} [${variant}]`, error.message.split('\n')[0], want[variant]) }
      }
    }
  }

  await cases([
    // 1. the app rewrites the list
    ['1 list rewritten round the reached option, Enter', async () => { await start('ch', ['ArrowDown']); await reply(['Cherry', 'Champion']); return enter() }, ['ch', ['ch']], ['Champion', []]],
    ['1 reached option removed, Enter', async () => { await start('ch', ['ArrowDown']); await reply(['Cherry']); return [...await enter(), await isOpen()] }, ['ch', ['ch'], true], ['ch', [], false]],
    ['1 reached option disabled, Enter', async () => { await start('ch', ['ArrowDown']); await reply(['-Champion', 'Cherry']); return enter() }, ['ch', ['ch']], ['ch', []]],
    ['1 removed, a second rewrite, Enter', async () => { await start('ch', ['ArrowDown']); await reply(['Cherry']); await reply(['Champion']); return enter() }, ['ch', ['ch']], ['ch', []]],
    ['1 removed, Enter, Enter', async () => { await start('ch', ['ArrowDown']); await reply(['Cherry']); await press('Enter'); return enter() }, ['ch', ['ch', 'ch']], ['ch', ['ch']]],
    ['1 removed, then she types on, Enter', async () => { await start('ch', ['ArrowDown']); await reply(['Cherry']); await page.keyboard.type('i'); return enter() }, ['chi', ['chi']], ['chi', ['chi']]],
    ['1 reached, she types on, Enter', async () => { await start('ch', ['ArrowDown']); await page.keyboard.type('i'); return enter() }, ['chi', ['chi']], ['chi', ['chi']]],
    // 8 and 1 together
    ['8 reply empties an open list, no empty words: open?', async () => { await start('ch', [], plain(undefined, 'filter="none"')); await page.keyboard.type('a'); await reply([]); return isOpen() }, true, false],
    ['8 reply empties it, with empty words: open?', async () => { await start('ch'); await reply([]); return isOpen() }, true, true],
    ['1+8 reached, all removed, no empty words, Enter', async () => { await start('ch', [], plain(undefined, 'filter="none"')); await page.keyboard.type('a'); await press('ArrowDown'); await reply([]); return enter() }, ['cha', ['cha']], ['cha', []]],
    // 2. composition
    ...[{ isComposing: true }, { keyCode: 229 }].flatMap((how) => [
      [`2 made-up Enter ${JSON.stringify(how)}`, async () => { await start('ch', ['ArrowDown']); await made({ key: 'Enter', ...how }); return value() }, 'Champion', 'ch'],
      [`2 made-up Down ${JSON.stringify(how)}: reached`, async () => { await start('ch'); await made({ key: 'ArrowDown', ...how }); return reached() }, 'Champion', null],
      [`2 made-up Escape ${JSON.stringify(how)}: open?`, async () => { await start('ch'); await made({ key: 'Escape', ...how }); return isOpen() }, false, true],
    ]),
    // 3. Enter with nothing reached
    ['3 own word with suggestions, Enter: value, sent, open', async () => { await start('ch'); return [...await enter(), await isOpen()] }, ['ch', ['ch'], true], ['ch', ['ch'], false]],
    ['3 nothing matches, Enter', async () => { await start('zz'); return [...await enter(), await isOpen()] }, ['zz', ['zz'], true], ['zz', ['zz'], false]],
    ['3 then a click on the button', async () => { await start('Medlar', ['Enter']); await sent(); await clickAway('form > button'); return sent() }, [], ['Medlar']],
    // 4. a shut list shortened
    ['4 shut, shortened, then a key: errors', async () => { await start('ch', ['Tab']); await page.focus('#i'); await reply([]); await press('ArrowLeft'); await tick(); return page.evaluate(() => errors) }, 1, 0],
    // 5. Escape
    ['5 open list, Escape: value, open', async () => { await start('ch', ['Escape']); return [await value(), await isOpen(), await page.evaluate(() => prevented)] }, ['ch', false, true], ['ch', false, true]],
    ['5 shut list, Escape: value, cancelled', async () => { await start('ch', ['Escape', 'Escape']); return [await value(), await page.evaluate(() => prevented)] }, ['', true], ['ch', false], ['', true]],
    ['5 in a dialog, Escape twice: dialog open, word', async () => { await open(`<dialog id="d">${plain()}</dialog>`); await page.evaluate(() => d.showModal()); await page.focus('#i'); await page.keyboard.type('ch'); await press('Escape', 'Escape'); await tick(); return page.evaluate(() => [d.open, i.value]) }, [true, ''], [false, 'ch'], [true, '']],
    ['5 type=search, no filter attribute, shut list, Escape: value, list open', async () => { await start('ch', ['Escape'], plain(undefined, '', 'type="search"')); await press('Escape'); await tick(); return [await value(), await isOpen()] }, ['', false], engine === 'webkit' ? ['ch', false] : ['', false], ['', false]],
    // 6. Control and Command
    ...['Control', 'Meta'].flatMap((mod_) => [
      [`6 ${mod_}+Down, shut: open, cancelled`, async () => { await start('ch', ['Escape', `${mod_}+ArrowDown`]); return [await isOpen(), await page.evaluate(() => prevented)] }, [true, true], [false, false]],
      [`6 ${mod_}+Up, open: reached, cancelled`, async () => { await start('ch', [`${mod_}+ArrowUp`]); return [await reached(), await page.evaluate(() => prevented)] }, ['Chinese quince', true], [null, false]],
    ]),
    ['6 Alt+Up closes', async () => { await start('ch', ['Alt+ArrowUp']); return isOpen() }, false, false],
    // 7. a cancelled key
    ...['Enter', 'ArrowDown', 'Escape'].map((key) => [`7 ${key} cancelled by the field's own listener: value, reached, open`, async () => {
      await start('ch', ['ArrowDown']); await page.evaluate((key) => i.addEventListener('keydown', (e) => { if (e.key === key) e.preventDefault() }), key); await press(key); return [await value(), await reached(), await isOpen()]
    }, key === 'Enter' ? ['Champion', null, false] : key === 'ArrowDown' ? ['ch', 'Chinese quince', true] : ['ch', null, false], ['ch', 'Champion', true]]),
    // must stay
    ['stays: type, Tab', async () => { await start('Medlar', ['Tab']); return [await value(), await sent(), await isOpen()] }, ['Medlar', [], false], ['Medlar', [], false]],
    ['stays: Down, Enter', async () => { await start('ch', ['ArrowDown']); return enter() }, ['Champion', []], ['Champion', []]],
    ['stays: Down wraps', async () => { await start('ch', ['ArrowDown', 'ArrowDown', 'ArrowDown']); return reached() }, 'Champion', 'Champion'],
    ['stays: disabled passed over', async () => { await start('c', ['ArrowDown', 'ArrowDown'], plain(['Champion', '-Cherry', 'Cox'])); return reached() }, 'Cox', 'Cox'],
    ['stays: Alt+Down opens without moving', async () => { await start('ch', ['Escape', 'Alt+ArrowDown']); return [await isOpen(), await reached()] }, [true, null], [true, null]],
    ['stays: click chooses; input then change', async () => { await start('ch'); await page.evaluate(() => heard.splice(0)); await page.click('[role=option]'); return [await value(), await page.evaluate(() => heard), await sent()] }, ['Champion', ['input', 'change'], []], ['Champion', ['input', 'change'], []]],
    ['stays: module arrives mid word: fields, value, caret', async () => {
      await open(plain(), ''); await page.focus('#i'); await page.keyboard.type('cha'); await press('ArrowLeft'); await page.addScriptTag({ url: '/dist/components/combobox.js', type: 'module' }); await page.waitForFunction(() => customElements.get('insufferable-combobox'))
      return page.evaluate(() => [new FormData(f).getAll('i').length, i.value, i.selectionStart])
    }, [1, 'cha', 2], [1, 'cha', 2]],
  ])

  if (engine === 'chromium') {
    const cdp = await page.context().newCDPSession(page)
    const compose = async (key) => {
      await open(plain(['Momo'], '')); await page.focus('#i'); await cdp.send('Input.imeSetComposition', { text: 'mo', selectionStart: 2, selectionEnd: 2 }); await press('ArrowDown', key)
      await cdp.send('Input.insertText', { text: 'もも' }); return value()
    }
    await cases([
      ['2 protocol: compose "mo", Down, Enter, commit', () => compose('Enter'), 'Momoもも', 'もも'],
      ['2 protocol: compose "mo", Down, Escape, commit', () => compose('Escape'), 'もも', 'もも'],
    ])
  }

  // The recipe's two scripts, over each module, with the capturing listener and without.
  for (const [how, listener] of [['with the listener', guard], ['without', '']]) {
    const chip = () => start('', [], listener + head + chips, '')
    const all = () => page.$$eval('.chips li', (l) => l.map((x) => x.firstChild.data))
    const own = async (text, then) => { await open(listener + head + chips, ''); await page.waitForSelector('.chips', { state: 'attached' }); await page.focus('.chips ~ insufferable-combobox input'); await page.keyboard.type(text); await then(); await tick(); return [await all(), await sent(), await isOpen()] }
    const made_ = [['Medlar'], [], false]
    await cases([
      [`chips ${how}: "Medlar", Enter three times`, () => own('Medlar', () => press('Enter', 'Enter', 'Enter')), made_, made_],
      [`chips ${how}: "c", Enter, button`, () => own('c', async () => { await press('Enter'); await clickAway('form > button') }), [['c'], ['c'], false], [['c'], ['c'], false]],
      [`chips ${how}: half a word, button`, () => own('Quin', () => clickAway('form > button')), [['Quin'], ['Quin'], false], [['Quin'], ['Quin'], false]],
      [`chips ${how}: Down, Enter`, () => own('co', () => press('ArrowDown', 'Enter')), [['Mela cotogna'], [], false], [['Mela cotogna'], [], false]],
    ])
    const fake = `<script>window.search = (t) => new Promise((ok) => setTimeout(() => ok(['Champion', 'Chinese quince']), 250))</script>`
    const lateRun = async (keys, wait = 450) => { await open(listener + head + fake + late); await page.focus('#variety'); await page.keyboard.type('ch'); await page.waitForTimeout(wait); await press(...keys); await page.waitForTimeout(450); return [await value(), await sent(), await isOpen()] }
    await cases([
      [`late ${how}: answered, Down, Enter`, () => lateRun(['ArrowDown', 'Enter']), ['Champion', [], false], ['Champion', [], false]],
      [`late ${how}: Enter while waiting`, () => lateRun(['Enter'], 60), ['ch', ['ch'], false], ['ch', ['ch'], false]],
      [`late ${how}: Escape while waiting`, () => lateRun(['Escape'], 60), how === 'without' ? ['', [], false] : ['ch', [], false], ['ch', [], false], how === 'without' ? ['', [], false] : ['ch', [], false]],
      [`late ${how}: answered, Enter on own word`, () => lateRun(['Enter']), ['ch', ['ch'], true], ['ch', ['ch'], false]],
      // A limit: the script's made-up input is heard as typing, so a second answer still lets the reached option go.
      [`late ${how}: a second answer and its made-up input, reached option`, async () => { await lateRun(['ArrowDown']); await page.evaluate(async () => { found.replaceChildren(new Option('Champion')); await null; variety.dispatchEvent(new Event('input', { bubbles: true })) }); return [await reached(), ...await enter()] }, [null, 'ch', ['ch']], [null, 'ch', ['ch']]],
    ])
  }

  // Tabularius's shape, in a pane that lies over the page and in one that stands.
  for (const [how, pane] of [['popover pane', 'popover'], ['standing pane', '']]) {
    const tab = async (typed, keys = [], loaded = true) => {
      await open(tabularius(pane)); if (pane) await page.evaluate(() => tree.showPopover())
      await page.focus('#find'); if (loaded) await page.evaluate(() => arrive()); await page.keyboard.type(typed); await tick(); await press(...keys); await tick()
    }
    const state = () => page.evaluate(() => [document.getElementById('find').value, document.querySelector('[role=listbox]').matches(':popover-open'), tree.matches(':popover-open'), went])
    const inPane = pane !== ''
    await cases([
      [`tabularius ${how}: Down passes the message line, Enter goes`, async () => { await tab('docs', ['ArrowDown', 'Enter']); return state() }, ['', false, inPane, ['docs/map.md']], ['', false, inPane, ['docs/map.md']]],
      [`tabularius ${how}: Tab goes nowhere`, async () => { await tab('docs', ['Tab']); return state() }, ['docs', false, inPane, []], ['docs', false, inPane, []]],
      [`tabularius ${how}: Enter with none reached`, async () => { await tab('docs', ['Enter']); return state() }, ['docs', true, inPane, []], ['docs', false, inPane, []]],
      [`tabularius ${how}: Enter while reading, the record lands`, async () => { await tab('docs', ['Enter'], false); await page.evaluate(() => arrive()); await tick(); return state() }, ['docs', true, inPane, []], ['docs', false, inPane, []]],
      [`tabularius ${how}: one Escape`, async () => { await tab('docs', ['Escape']); return state() }, ['docs', false, inPane, []], ['docs', false, inPane, []]],
      [`tabularius ${how}: two Escapes`, async () => { await tab('docs', ['Escape', 'Escape']); return state() }, ['', false, inPane, []],
        engine === 'webkit' ? ['docs', false, false, []] : ['', false, inPane, []], ['', false, inPane, []]],
    ])
  }

  // Measured, not decided: the list that opens by itself. Each line is what happens after a reply; `true` is an open list.
  variant = 'auto'
  const noWords = plain([], 'filter="none"')
  const after = async (act, html = noWords, list = ['Champion']) => { await open(html); await page.focus('#i'); await page.keyboard.type('ch'); await act(); await reply(list); return isOpen() }
  for (variant of ['full', 'auto']) see(`auto: a reply after typing opens [${variant}]`, await after(async () => {}))
  variant = 'auto'
  for (const [name, act, html, list] of [
    ['after Escape', () => press('Escape')], ['after Enter', () => press('Enter')], ['after Tab', () => press('Tab')], ['after Alt+Up on an open list', async () => { await reply(['Champion']); await press('Alt+ArrowUp') }],
    ['after a choice by key, then another reply', async () => { await reply(['Champion']); await press('ArrowDown', 'Enter') }],
    ['after a choice by pointer', async () => { await reply(['Champion']); await page.click('[role=option]') }],
    ['after a click elsewhere', () => clickAway('#away')], ['after a click on the button', () => clickAway('form > button')], ['after focus moves by script', () => page.evaluate(() => document.querySelector('button').focus())],
    ['never typed, only focused', () => page.evaluate(() => { i.blur(); i.focus() })],
    ['field made disabled by the app', () => page.evaluate(() => { i.disabled = true })],
    ['field made read-only by the app', () => page.evaluate(() => { i.readOnly = true })],
    ['form sent by script, focus stays', () => page.evaluate(() => f.requestSubmit())],
    ['form reset by script', () => page.evaluate(() => f.reset())],
    ['value cleared by the app', () => page.evaluate(() => { i.value = '' })],
    ['she erases the word, the old answer lands', () => press('Backspace', 'Backspace')],
    ['a reply that is only a message line', async () => {}, noWords, ['-No answer']],
    ['an empty reply, then a full one', () => reply([])],
    ['ten seconds later, a refresh of the same data', async () => { await reply(['Champion']); await page.waitForTimeout(300) }],
    ['filtered field, app rewrites', async () => { await press('Escape'); await page.keyboard.type('a') }, plain([], '')],
  ]) see(`auto: ${name}`, await after(act, html, list))
})
