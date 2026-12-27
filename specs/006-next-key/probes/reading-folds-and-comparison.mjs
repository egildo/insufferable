// One recipe in three countries, in five arrangements (the carousel is not built). The word "membrillo" is only in the third passage, #es.
import { execFileSync } from 'node:child_process'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { probe } from './browser.mjs'

const filler = (n) => Array.from({ length: 6 }, (_, i) => `<p>${n}: step ${i + 1}. Cook the fruit slowly, stir from the bottom of the pan, and let the paste darken before you pour it into the tray to set.</p>`).join('')
const facts = { pt: ['Portugal', 'Sugar 800 g per kg.'], it: ['Italy', 'Sugar 700 g per kg.'], es: ['Spain', 'Sugar 1000 g per kg. In Spain it is dulce de membrillo.'] }
const body = (k) => `<p>${facts[k][1]}</p>${filler(facts[k][0])}<p>End of ${facts[k][0]}.</p>`
const all = Object.keys(facts)
const links = '<p><a id="go" href="#es">The Spanish way</a> <a id="gotab" href="#tab-es">The Spanish tab</a></p>'
const tabs = (extra = '') => `<insufferable-tabs aria-label="Country">${all.map((k) => `<button type="button" id="tab-${k}" aria-controls="${k}">${facts[k][0]}</button>`).join('')}</insufferable-tabs>${all.map((k, i) => `<section id="${k}" ${i ? extra : ''}><h3>${facts[k][0]}</h3>${body(k)}</section>`).join('')}`
const folds = (name, idOn = 'inner') => all.map((k) => `<details ${name} ${idOn === 'details' ? `id="${k}"` : ''}><summary>${facts[k][0]}</summary><div ${idOn === 'inner' ? `id="${k}"` : ''}>${body(k)}</div></details>`).join('')
const script = '<script type="module" src="/dist/components/tabs.js"></script>'
const forms = {
  everything: all.map((k) => `<section id="${k}"><h3>${facts[k][0]}</h3>${body(k)}</section>`).join(''),
  details: folds(''),
  'details, id on the details': folds('', 'details'),
  named: folds('name="country"'),
  tabs: tabs() + script,
  'tabs, until-found authored': tabs('hidden="until-found"') + script,
  'until-found, no tabs (control)': tabs('hidden="until-found"'),
  'plain hidden (control)': tabs('hidden'),
  'tabs, script never': tabs(),
}
const top = '<main style="max-inline-size:40rem;margin:auto">' + links + '<p>Intro.</p>'.repeat(3)
const tail = '</main>' + '<p>after</p>'.repeat(40)

const state = (page) => page.evaluate(() => {
  const es = document.getElementById('es')
  const p = [...document.querySelectorAll('p')].find((p) => p.textContent.includes('membrillo'))
  return {
    shown: p.checkVisibility(), esTop: Math.round(es.getBoundingClientRect().top), y: Math.round(scrollY),
    hidden: es.getAttribute('hidden'),
    open: [...document.querySelectorAll('details')].map((d) => +d.open).join(''),
    selected: document.querySelector('[aria-selected=true]')?.textContent,
  }
})
const settle = (page) => page.waitForTimeout(400)

await probe('reading folds', async ({ page, base, blank, see, expect, engine }) => {
  const make = async (form, hash = '') => {
    await page.goto('about:blank')
    await blank(top + forms[form] + tail)
    if (hash) { await page.goto('about:blank'); await page.goto(`${base}/blank.html${hash}`) }
    await settle(page)
  }

  console.log(' -- 1. links')
  for (const form of Object.keys(forms)) {
    await make(form)
    if (form.startsWith('details') || form === 'named') await page.locator('summary').first().click()
    await page.click('#go'); await settle(page)
    see(`${form} · link in page`, await state(page))
    await make(form, '#es')
    see(`${form} · cold load`, await state(page))
  }
  for (const form of ['tabs', 'tabs, until-found authored']) {
    await make(form); await page.click('#gotab'); await settle(page)
    see(`${form} · link to tab button, in page`, await state(page))
    await make(form, '#tab-es')
    see(`${form} · link to tab button, cold`, await state(page))
  }
  // Fragment scroll may run before or after the module: hold the module back.
  for (const form of ['tabs', 'tabs, until-found authored']) {
    await page.route('**/components/tabs.js', async (route) => { await new Promise((r) => setTimeout(r, 1500)); await route.continue() })
    await page.goto('about:blank')
    await blank(top + forms[form] + tail); await page.goto('about:blank')
    await page.goto(`${base}/blank.html#es`, { waitUntil: 'commit' })
    await page.waitForSelector('#es', { state: 'attached' }); await page.waitForTimeout(700)
    see(`${form} · cold, before the late script`, await state(page))
    await page.waitForFunction(() => customElements.get('insufferable-tabs')); await settle(page)
    see(`${form} · cold, after the late script`, await state(page))
    await page.unroute('**/components/tabs.js')
  }

  console.log(' -- 2. Back and reload')
  for (const form of ['details', 'named', 'tabs']) {
    await make(form)
    await page.click('#go'); await settle(page)
    const press = form === 'tabs' ? (k) => page.click(`#tab-${k}`) : (k) => page.locator('summary').nth(all.indexOf(k)).click()
    await press('pt'); await press('it'); await settle(page)
    see(`${form} · after link, two presses`, { url: new URL(page.url()).hash, ...await state(page) })
    await page.goBack(); await settle(page)
    see(`${form} · Back`, { url: new URL(page.url()).hash, ...await state(page) })
    await page.reload(); await settle(page)
    see(`${form} · reload`, await state(page))
    await page.goForward(); await settle(page)
    see(`${form} · Forward`, { url: new URL(page.url()).hash, ...await state(page) })
    await page.reload(); await settle(page)
    see(`${form} · reload with #es`, await state(page))
  }

  console.log(' -- 3. paper')
  const rule = '<style>@media print { details::details-content { content-visibility: visible; display: block } }</style>'
  see('supports ::details-content', await page.evaluate(() => CSS.supports('selector(details::details-content)')))
  for (const [label, form, extra] of [['everything', 'everything'], ['details', 'details'], ['named', 'named'], ['tabs', 'tabs'], ['until-found', 'until-found, no tabs (control)'], ['details + rule', 'details', rule], ['named + rule', 'named', rule]]) {
    await blank(top + forms[form] + '</main>' + (extra ?? ''))
    await settle(page)
    if (label.startsWith('details') || label.startsWith('named')) await page.locator('summary').first().click()
    await page.emulateMedia({ media: 'print' })
    see(`${label} · print media, height of each "End of" line`, await page.evaluate(() => [...document.querySelectorAll('p')].filter((p) => p.textContent.startsWith('End of')).map((p) => p.checkVisibility() && p.getBoundingClientRect().height > 0)))
    if (engine === 'chromium') {
      const file = join(tmpdir(), 'reading-folds.pdf')
      await page.pdf({ path: file })
      const text = execFileSync('pdftotext', ['-layout', file, '-']).toString()
      see(`${label} · pdf`, { ends: text.match(/End of \w+/g), membrillo: text.includes('membrillo'), names: ['Portugal', 'Italy', 'Spain'].filter((n) => new RegExp(`^\\s*${n}\\b(?!:)`, 'm').test(text)) })
    }
    await page.emulateMedia({ media: null })
  }

  console.log(' -- 4. the script arrives while the person reads the third passage')
  let release
  const held = new Promise((r) => { release = r })
  await page.route('**/components/tabs.js', async (route) => { await held; await route.continue() })
  await page.goto('about:blank')
  const loading = blank(top + forms.tabs + tail)
  await page.waitForSelector('#es', { state: 'attached' })
  await page.waitForTimeout(500)
  await page.locator('#es p').nth(3).evaluate((el) => el.scrollIntoView())
  const reading = () => page.evaluate(() => { const p = document.querySelectorAll('#es p')[3]; return { y: Math.round(scrollY), paragraphTop: Math.round(p.getBoundingClientRect().top), shown: p.checkVisibility() } })
  see('before the script', await reading())
  release()
  await loading
  await page.waitForFunction(() => customElements.get('insufferable-tabs')); await settle(page)
  see('after the script', await reading())
  await page.unroute('**/components/tabs.js')

  console.log(' -- 5. the exclusive group')
  for (const at of [500, 100]) {
    await make('named')
    await page.locator('summary').first().click()
    const second = page.locator('summary').nth(1)
    await second.evaluate((el, at) => scrollBy(0, el.getBoundingClientRect().top - at), at)
    await settle(page)
    const box = await second.boundingBox()
    await page.mouse.click(box.x + 20, box.y + box.height / 2); await settle(page)
    see(`summary pressed at y=${Math.round(box.y)}, now at`, Math.round((await second.boundingBox()).y))
  }

  console.log(' -- 6. a heading in a summary')
  await blank('<h3>Outside</h3><details><summary><h3>Inside summary</h3></summary>x</details><details open><summary><h3>Inside open</h3></summary>x</details>')
  if (engine === 'chromium') {
    const cdp = await page.context().newCDPSession(page)
    const { nodes } = await cdp.send('Accessibility.getFullAXTree')
    see('chromium tree', nodes.filter((n) => !n.ignored && ['heading', 'DisclosureTriangle', 'button', 'summary', 'group', 'Details'].includes(n.role?.value)).map((n) => `${n.role.value} "${n.name?.value ?? ''}"`))
    await cdp.detach()
  }

  console.log(' -- 7. side by side')
  const cols = `<div style="display:grid;gap:1rem;grid-template-columns:repeat(auto-fit,minmax(18rem,1fr));padding:1rem">${forms.everything}</div>`
  const table = '<table><caption>Per kilogram of fruit</caption><thead><tr><td></td><th>Portugal</th><th>Italy</th><th>Spain</th></tr></thead><tbody><tr><th scope="row">Sugar</th><td>800 g</td><td>700 g</td><td>1000 g</td></tr><tr><th scope="row">Time</th><td>60 min</td><td>75 min</td><td>90 min</td></tr><tr><th scope="row">Yield</th><td>1.3 kg</td><td>1.2 kg</td><td>1.5 kg</td></tr></tbody></table>'
  for (const width of [1280, 390]) {
    await page.setViewportSize({ width, height: 700 })
    await blank('<meta name="viewport" content="width=device-width">' + cols)
    see(`${width} · the three sugar lines [x, y]`, await page.evaluate(() => [...document.querySelectorAll('p')].filter((p) => p.textContent.startsWith('Sugar')).map((p) => [Math.round(p.getBoundingClientRect().x), Math.round(p.getBoundingClientRect().y)])))
    await blank('<meta name="viewport" content="width=device-width">' + table)
    see(`${width} · table [width, height, page scroll width]`, await page.evaluate(() => { const r = document.querySelector('table').getBoundingClientRect(); return [Math.round(r.width), Math.round(r.height), document.documentElement.scrollWidth] }))
  }
  await page.setViewportSize({ width: 1280, height: 720 })
})
