// What an author translating a small app meets: a Polish plural, a name in the other direction,
// long labels at 320 px, a shortcut's label. SHOTS=<folder> saves the pictures; ONLY=plural,bidi,count,labels,keys picks.
// The German and Finnish words are ordinary ones, not checked by a translator.
import { probe } from './browser.mjs'

const only = (process.env.ONLY ?? 'plural,bidi,count,labels,keys').split(',')
const shots = process.env.SHOTS
const shot = async (page, name, engine) => { if (shots) await page.screenshot({ path: `${shots}/${name}-${engine}.png`, fullPage: true }) }
const script = (names) => names.map((n) => `<script type="module" src="/dist/components/${n}.js"></script>`).join('')
const defined = (page, name) => page.waitForFunction((n) => customElements.get(n), name)

// ---------- 1. plurals
const polish = `const forms = { one: '{n} wynik', few: '{n} wyniki', many: '{n} wyników', other: '{n} wyniku' };
  const rules = new Intl.PluralRules('pl');`
const apps = {
  // no app script: one attribute, one form
  none: '',
  // on the field, so it runs before the element, which listens on its own host: count by filtering a second time
  twice: `<script type="module">import { matches } from '/dist/keys.js'; ${polish}
    field.addEventListener('input', () => {
      const texts = [...list.options].map((o) => (o.label || o.value) + ' ' + o.value);
      const n = matches(field.value, texts).length;
      box.setAttribute('results', forms[rules.select(n)]);
    });</script>`,
  // on the document, so it runs after the element: read the count off the element's own list
  after: `<script type="module">${polish}
    document.addEventListener('input', () => {
      box.setAttribute('results', forms[rules.select(box.querySelectorAll('[role=option]').length)]);
    });</script>`,
  // the same, then touch the datalist so that the element draws and announces again
  nudge: `<script type="module">${polish}
    document.addEventListener('input', () => {
      box.setAttribute('results', forms[rules.select(box.querySelectorAll('[role=option]').length)]);
      list.toggleAttribute('data-again');
    });</script>`,
}

if (only.includes('plural')) await probe('plurals: the status line', async ({ page, blank, see, expect }) => {
  const messages = []
  page.on('console', (m) => messages.push(m.text()))
  for (const [name, app] of [...Object.entries(apps), ['english', ''], ['no words', '']]) {
    const results = name === 'english' ? 'results="{n} results"' : name === 'no words' ? '' : 'results="{n} wyników"'
    await blank(`<form><insufferable-combobox ${results}><label>Owoc <input id="field" list="list"></label>
      <datalist id="list"><option value="abc"><option value="abd"><option value="axe"><option value="aye"><option value="aze"></datalist>
      </insufferable-combobox></form>${script(['combobox'])}${app}
      <script>var box = document.querySelector('insufferable-combobox'), field = document.getElementById('field'), list = document.getElementById('list')</script>`)
    await defined(page, 'insufferable-combobox')
    await page.waitForTimeout(50)
    await page.evaluate(() => {
      window.said = []
      new MutationObserver((records) => records.forEach((r) => said.push([...r.addedNodes].map((n) => n.textContent).join('') || '(empty)')))
        .observe(document.querySelector('[role=status]'), { childList: true })
    })
    const step = async (label, run) => {
      await page.evaluate(() => { said.length = 0 })
      await run()
      await page.waitForTimeout(30)
      see(`${name} · ${label}`, await page.evaluate(() => said.join(' -> ') || '(nothing written)'))
    }
    await page.locator('#field').focus()
    await step('type a (5)', () => page.keyboard.type('a'))
    await step('type b (2)', () => page.keyboard.type('b'))
    await step('type c (1)', () => page.keyboard.type('c'))
    await step('Backspace (2)', () => page.keyboard.press('Backspace'))
    await step('type q (0)', () => page.keyboard.type('q'))
    if (name === 'twice' || name === 'nudge') {
      await page.keyboard.press('Backspace')
      await page.keyboard.press('Backspace')
      await page.keyboard.press('Escape')
      await step('reset the form, then Down (5)', async () => {
        await page.keyboard.type('b'); await page.keyboard.press('Escape')
        await page.evaluate(() => document.querySelector('form').reset())
        await page.evaluate(() => { said.length = 0 })
        await page.keyboard.press('ArrowDown')
      })
    }
    if (name === 'english') expect('the control case, five matches', await page.evaluate(async () => {
      field.value = ''; field.dispatchEvent(new Event('input', { bubbles: true })); return document.querySelector('[role=status]').textContent
    }), '5 results')
  }
  see('console, all runs', messages)
  see('PluralRules pl 1 2 5 22 25 1.5', await page.evaluate(() => [1, 2, 5, 22, 25, 1.5].map((n) => new Intl.PluralRules('pl').select(n))))
})

// ---------- 2. direction
const wraps = {
  bare: (t) => t,
  bdi: (t) => `<bdi>${t}</bdi>`,
}
const places = (name, sentence, how) => {
  const w = wraps[how === 'auto' ? 'bare' : how]
  const a = how === 'auto' ? ' dir="auto"' : ''
  return `<section data-how="${how}"><h2>${how}</h2>
    <div class="toasts" role="status"><div class="toast"><p data-at="toast"${a}>${sentence(w(name))}</p></div></div>
    <ul class="chips"><li><span data-at="chip"${a}>${w(name)}</span> <button aria-label="x">x</button></li></ul>
    <table><tbody><tr><td data-at="cell"${a}>${w(name)}</td><td>12</td></tr></tbody></table>
    <insufferable-tabs aria-label="t"><button data-at="tab" aria-controls="p-${how}"${a}>${w(name)} <data value="3">3</data></button></insufferable-tabs><div id="p-${how}">p</div>
    <insufferable-tree aria-label="r"><ul><li><span><span data-at="tree"${a}>${w(name)}</span> <code>.name</code></span></li></ul></insufferable-tree>
    <insufferable-combobox results="{n}"><label>f <input list="l-${how}" id="f-${how}"${a}></label><datalist id="l-${how}">
      <option value="${name}"><option value="${name} b"></datalist></insufferable-combobox>
  </section>`
}
// the characters of an element from left to right, line by line, as drawn (a mirrored bracket keeps its own letter here)
const drawn = (el) => {
  const out = []
  const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT)
  for (let node; (node = walk.nextNode());) for (let i = 0; i < node.length; i++) {
    const range = document.createRange(); range.setStart(node, i); range.setEnd(node, i + 1)
    const r = range.getBoundingClientRect()
    if (r.width) out.push([Math.round(r.top / 12), r.left, node.data[i]])
  }
  return out.sort((a, b) => a[0] - b[0] || a[1] - b[1]).map((c) => c[2]).join('')
}

if (only.includes('bidi')) await probe('direction: a name from the other one', async ({ page, blank, see, engine }) => {
  const cases = [
    ['ar', 'rtl', 'Champion (2)', (x) => `تمت إضافة ${x}`],
    ['en', 'ltr', 'سفرجل (2)', (x) => `Added ${x} to the list`],
    ['en', 'ltr', 'Champion (2)', (x) => `Added ${x} to the list`], // the control: the page's own direction
  ]
  for (const [index, [lang, dir, name, sentence]] of cases.entries()) {
    await blank(`${script(['tabs', 'tree', 'combobox'])}<style>body{display:flex;gap:16px}section{inline-size:240px}</style>
      <script>document.documentElement.lang='${lang}';document.documentElement.dir='${dir}'</script>${['bare', 'bdi', 'auto'].map((how) => places(name, sentence, how)).join('')}`)
    await defined(page, 'insufferable-combobox')
    const title = `${lang} page, ${name}`
    see(`${title}, text in logical order`, name)
    for (const how of ['bare', 'bdi', 'auto']) {
      const got = {}
      for (const at of ['toast', 'chip', 'cell', 'tab', 'tree']) got[at] = await page.locator(`[data-how=${how}] [data-at=${at}]`).evaluate(drawn)
      await page.locator(`#f-${how}`).fill('')
      await page.locator(`#f-${how}`).press('ArrowDown')
      got.option = await page.locator(`[data-how=${how}] [role=option]`).first().evaluate(drawn)
      await page.locator(`#f-${how}`).press('Escape')
      see(`  ${how}`, got)
    }
    await shot(page, `bidi-${index}`, engine)
    // the option: what an app can do when the element writes the text itself
    for (const fix of ['isolates in label', 'css plaintext']) {
      await blank(`${script(['combobox'])}<script>document.documentElement.dir='${dir}'</script>
        ${fix === 'css plaintext' ? '<style>insufferable-combobox [role=option]{unicode-bidi:plaintext}</style>' : ''}
        <insufferable-combobox><label>f <input list="l" id="f"></label><datalist id="l">
        <option value="${name}"${fix === 'isolates in label' ? ` label="⁨${name}⁩"` : ''}></option></datalist></insufferable-combobox>`)
      await defined(page, 'insufferable-combobox')
      await page.locator('#f').press('ArrowDown')
      see(`  option, ${fix}`, [await page.locator('[role=option]').first().evaluate(drawn), await page.locator('[role=option]').first().evaluate((o) => getComputedStyle(o).textAlign + ' x=' + Math.round((() => { const r = document.createRange(); r.selectNodeContents(o); return r.getBoundingClientRect().left - o.getBoundingClientRect().left })()))])
      if (shots) await page.screenshot({ path: `${shots}/option-${index}-${fix.split(' ')[0]}-${engine}.png`, clip: { x: 0, y: 0, width: 400, height: 140 } })
    }
  }
}, { viewport: { width: 820, height: 700 } })

// a number that follows a name in the same line of text, where no paired bracket holds it
if (only.includes('count')) await probe('direction: a count after the name', async ({ page, blank, see, engine }) => {
  for (const [dir, name] of [['rtl', 'Champion'], ['ltr', 'سفرجل'], ['ltr', 'Champion']]) {
    await blank(`${script(['tree'])}<script>document.documentElement.dir='${dir}'</script>${[['bare', name], ['bdi', `<bdi>${name}</bdi>`]].map(([how, n]) =>
      `<button id="button-${how}">${n} <data value="3">3</data></button><button id="chord-${how}">${n}: 3</button>
       <insufferable-tree aria-label="r"><ul><li><span id="row-${how}"><span>${n}</span> <data value="3">3</data></span></li></ul></insufferable-tree>`).join('')}`)
    await defined(page, 'insufferable-tree')
    const got = {}
    for (const id of ['button-bare', 'chord-bare', 'row-bare', 'button-bdi', 'chord-bdi', 'row-bdi']) got[id] = await page.locator(`#${id}`).evaluate(drawn)
    see(`${dir} page, ${name}, left to right as drawn`, got)
  }
})

// ---------- 3. short labels at 320 px
const words = {
  en: { bar: ['Bold', 'Italic', 'Find', 'Clear'], seg: ['Day', 'Week', 'Month'], foot: ['Cancel', 'Save draft', 'Publish'], cal: ['Previous month', 'Next month'] },
  de: { bar: ['Fett', 'Kursiv', 'Suchen', 'Formatierung entfernen'], seg: ['Tagesansicht', 'Wochenansicht', 'Monatsansicht'], foot: ['Abbrechen', 'Als Entwurf speichern', 'Veröffentlichen'], cal: ['Vorheriger Monat', 'Nächster Monat'] },
  fi: { bar: ['Lihavoi', 'Kursivoi', 'Etsi', 'Poista muotoilut'], seg: ['Päivänäkymä', 'Viikkonäkymä', 'Kuukausinäkymä'], foot: ['Peruuta', 'Tallenna luonnoksena', 'Julkaise'], cal: ['Edellinen kuukausi', 'Seuraava kuukausi'] },
}

if (only.includes('labels')) await probe('labels: German and Finnish at 320 px', async ({ page, blank, see, engine }) => {
  for (const [lang, w] of Object.entries(words)) {
    await blank(`<meta name="viewport" content="width=device-width, initial-scale=1">${script(['toolbar', 'calendar'])}
      <script>document.documentElement.lang='${lang}'</script>
      <insufferable-toolbar aria-label="t">${w.bar.map((t) => `<button class="plain">${t}</button>`).join('')}</insufferable-toolbar>
      <fieldset class="segmented"><legend>v</legend>${w.seg.map((t, i) => `<label><input type="radio" name="s" ${i ? '' : 'checked'}> ${t}</label>`).join('')}</fieldset>
      <insufferable-calendar value="2026-09-15" previous="${w.cal[0]}" next="${w.cal[1]}"></insufferable-calendar>
      <p><button commandfor="d" command="show-modal">open</button></p>
      <dialog id="d" aria-labelledby="h"><header><h2 id="h">T</h2></header><form method="dialog"><footer><button class="plain">${w.foot[0]}</button> <button>${w.foot[1]}</button> <button class="solid">${w.foot[2]}</button></footer></form></dialog>`)
    await defined(page, 'insufferable-calendar')
    const measure = (selector) => page.evaluate((s) => {
      const box = document.querySelector(s); const b = box.getBoundingClientRect()
      const items = [...box.querySelectorAll('button, label, h2')].filter((e) => !e.closest('td'))
      return {
        box: `${Math.round(b.width)}x${Math.round(b.height)}`,
        pastRight: Math.max(0, Math.round(Math.max(b.right, ...items.map((e) => e.getBoundingClientRect().right)) - document.documentElement.clientWidth)),
        rows: new Set(items.map((e) => Math.round(e.getBoundingClientRect().top))).size,
        items: items.map((e) => { const r = e.getBoundingClientRect(); return `${(e.textContent.trim() || e.getAttribute('aria-label'))} ${Math.round(r.width)}x${Math.round(r.height)}${e.scrollWidth > e.clientWidth + 1 ? ' CUT' : ''}` }),
      }
    }, selector)
    see(`${lang} page scrollWidth`, await page.evaluate(() => `${document.documentElement.scrollWidth} of ${document.documentElement.clientWidth}`))
    for (const s of ['insufferable-toolbar', 'fieldset.segmented', 'insufferable-calendar']) see(`${lang} ${s}`, await measure(s))
    await shot(page, `labels-${lang}`, engine)
    await page.getByRole('button', { name: 'open' }).click()
    see(`${lang} dialog footer`, await measure('dialog footer'))
    if (shots) await page.screenshot({ path: `${shots}/dialog-${lang}-${engine}.png` })
  }
}, { viewport: { width: 320, height: 800 } })

// ---------- 4. shortcut labels
if (only.includes('keys')) await probe('keys: the label, the attribute, the key', async ({ page, blank, see, ax, engine }) => {
  await blank(`${script(['menu'])}<button commandfor="m" command="toggle-popover">Actions</button>
    <insufferable-menu id="m" popover><button id="a">Print <kbd>⌘P</kbd></button>
    <button id="b" aria-keyshortcuts="Meta+L">Copy link <kbd aria-hidden="true">⌘L</kbd></button>
    <button id="c">Save <kbd><kbd>Ctrl</kbd>+<kbd>S</kbd></kbd></button></insufferable-menu>
    <script>window.heard = []; document.addEventListener('click', (e) => heard.push(e.target.closest('button')?.id), true)</script>`)
  await defined(page, 'insufferable-menu')
  await page.getByRole('button', { name: 'Actions' }).click()
  see('accessibility tree', await ax('#m'))
  if (engine === 'chromium') {
    const cdp = await page.context().newCDPSession(page)
    const { nodes } = await cdp.send('Accessibility.getFullAXTree')
    see('computed name and keyshortcuts', nodes.filter((n) => n.role?.value === 'menuitem').map((n) => ({ name: n.name?.value, keys: n.properties?.find((p) => p.name === 'keyshortcuts')?.value.value })))
  }
  await page.evaluate(() => { heard.length = 0 })
  await page.keyboard.press('Meta+L')
  await page.keyboard.press('Control+S')
  see('clicked by Meta+L and Control+S with the menu open', await page.evaluate(() => heard))
  see('what the page is told', await page.evaluate(() => ({ platform: navigator.platform, uaData: navigator.userAgentData?.platform ?? null })))
})
