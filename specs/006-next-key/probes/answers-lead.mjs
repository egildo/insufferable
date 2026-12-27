// The trials the account of answers rests on and no scout ran: figures without a script, the hidden file field,
// chips that are sent, rows of checkboxes, a refusal under a segmented control, and a combobox that tells a choice twice.
import { probe } from './browser.mjs'

const at = (page) => page.evaluate(() => document.activeElement.id || document.activeElement.localName)

for (const lang of ['en', 'it']) {
  await probe(`one and a half, page in ${lang}`, async ({ page, blank, engine, see, expect }) => {
    const fields = {
      'number, up to 20': '<input name="kg" type="number" min="0.1" max="20" step="0.1">',
      'text and a pattern': '<input name="kg" inputmode="decimal" pattern="[0-9]+([.,][0-9]+)?" required>',
    }
    for (const [name, field] of Object.entries(fields)) for (const typed of ['1,5', '1.5', '1.234,5', '2 kg', '25']) {
      await blank(`<script>document.documentElement.lang = '${lang}'</script><form><label>Kilograms ${field}</label></form>`)
      await page.focus('input'); await page.keyboard.type(typed)
      const got = await page.evaluate(() => [new FormData(document.forms[0]).get('kg'), document.forms[0].checkValidity()])
      if (name.startsWith('text')) expect(`${name}: ${typed}`, got, [typed, !['1.234,5', '2 kg'].includes(typed)])
      else if (typed === '1,5' && engine === 'chromium') expect(`${name}: ${typed}`, got, ['15', true])
      else see(`${name}: ${typed}`, got)
    }
  })
}

// Under Playwright WebKit's Tab passes over buttons and links, as Safari's does by default; Option and Tab reach them.
await probe('a file field hidden inside its label', async ({ page, blank, engine, expect }) => {
  const reached = async (hidden) => {
    await blank(`<style>.hide { display: none }</style><button id="before">Before</button><label>Open PDF<input type="file" id="file" class="${hidden ? 'hide' : ''}"></label><button id="after">After</button>`)
    await page.focus('#before'); await page.keyboard.press(engine === 'webkit' ? 'Alt+Tab' : 'Tab')
    return at(page)
  }
  expect('hidden: Tab goes to', await reached(true), 'after')
  expect('shown: Tab goes to', await reached(false), 'file')
  await blank(`<button id="open">Open PDF</button><input type="file" id="file" hidden><output id="name"></output><script>document.getElementById('open').onclick = () => file.click(); file.onchange = () => { document.getElementById('name').value = file.files[0]?.name ?? '' }</script>`)
  await page.focus('#open')
  const [chooser] = await Promise.all([page.waitForEvent('filechooser'), page.keyboard.press('Enter')])
  await chooser.setFiles({ name: 'quince.pdf', mimeType: 'application/pdf', buffer: Buffer.from('x') })
  expect('a button that opens it: the name, and the focus', [await page.$eval('#name', (o) => o.value), await at(page)], ['quince.pdf', 'open'])
})

await probe('chips, checkbox rows, and a refused segmented control', async ({ page, blank, expect }) => {
  const chip = (name) => `<li>${name}<input type="hidden" name="fruit" value="${name}"></li>`
  await blank(`<form><ul class="chips"><li>Bare</li>${chip('Quince')}${chip('Pear')}</ul></form>`)
  const sent = () => page.evaluate(() => new FormData(document.forms[0]).getAll('fruit'))
  expect('chips: only those with a hidden field are sent', await sent(), ['Quince', 'Pear'])
  await page.evaluate(() => document.querySelectorAll('li')[1].remove())
  expect('one chip removed', await sent(), ['Pear'])

  const rows = (type) => `<fieldset class="choices"><legend>Rows</legend>${['a', 'b'].map((v, i) => `<label><input type="${type}" name="${type}" value="${v}" ${i ? '' : 'checked'}> <span>${v}</span> <small>words</small></label>`).join('')}</fieldset>`
  await blank(`<div style="inline-size: 20rem">${rows('radio')}${rows('checkbox')}</div>`)
  const look = await page.$$eval('.choices', (all) => all.map((f) => [...f.querySelectorAll('label')].map((l) => { const s = getComputedStyle(l); return [s.backgroundColor, s.display, s.paddingInline].join() })))
  expect('checkbox rows are drawn as radio rows are', look[1], look[0])
  expect('a ticked row differs from one that is not', look[1][0] === look[1][1], false)

  await blank(`<form id="f"><fieldset class="segmented"><legend>Cook</legend><label><input type="radio" name="c" value="baked" required> Baked</label><label><input type="radio" name="c" value="raw"> Raw</label></fieldset><p id="why"></p><button>Send</button></form>
    <script>f.addEventListener('invalid', (e) => { why.textContent = e.target.validationMessage }, true); f.addEventListener('input', () => { if (f.checkValidity()) why.textContent = '' })</script>`)
  await page.click('button')
  expect('segmented: the words are on the page', (await page.textContent('#why')).length > 0, true)
  await page.focus('[value=baked]'); await page.keyboard.press('ArrowRight')
  expect('segmented: after an arrow they are gone', await page.textContent('#why'), '')
})

await probe('a calendar before its script, and a choice told twice', async ({ page, base, blank, engine, expect }) => {
  await blank(`<insufferable-calendar value="2026-11-12" previous="Previous month" next="Next month"><p>We pick on Saturdays.</p><label>Day <input type="date"></label></insufferable-calendar>`)
  expect('before the script the words are there', await page.isVisible('insufferable-calendar p'), true)
  await page.fill('input', '2026-11-20'); await page.addScriptTag({ type: 'module', url: `${base}/dist/components/calendar.js` }); await page.waitForSelector('td > button')
  expect('after it: the words, the field, the date it holds', await page.evaluate(() => [!!document.querySelector('insufferable-calendar p'), !!document.querySelector('input'), document.querySelector('insufferable-calendar').getAttribute('value')]), [false, false, '2026-11-12'])
  for (const empties of [false, true]) {
    await blank(`<insufferable-combobox><label>Variety <input id="i" list="v"></label><datalist id="v"><option value="Champion"><option value="Vranja"></datalist></insufferable-combobox><button id="b">Next</button>
      <script>window.log = []; i.addEventListener('change', () => { log.push(i.value); ${empties ? "i.value = ''" : ''} })</script><script type="module" src="/dist/components/combobox.js"></script>`)
    await page.waitForFunction(() => customElements.get('insufferable-combobox'))
    await page.focus('#i'); await page.keyboard.type('ch'); await page.keyboard.press('ArrowDown'); await page.keyboard.press('Enter'); await page.focus('#b'); await page.waitForTimeout(80)
    expect(`change, when the handler ${empties ? 'empties the field' : 'leaves the word'}`, await page.evaluate(() => log), !empties && engine !== 'webkit' ? ['Champion', 'Champion'] : ['Champion'])
  }
})
