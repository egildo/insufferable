// "List or Grid" over the same jars: tabs with two panels, against a segmented fieldset that restyles one list.
import { probe } from './browser.mjs'

const jars = ['Champion', 'Vranja', 'Meech']
const list = () => `<ul class="jars">${jars.map((j) => `<li><label><input type="checkbox" name="jar" value="${j}"> ${j}</label></li>`).join('')}</ul>`
const head = '<!doctype html><html lang="en"><meta charset="utf-8"><title>Jars</title><link rel="stylesheet" href="/dist/insufferable.css"><style>form:has([value=grid]:checked) .jars{display:grid;grid-template-columns:1fr 1fr 1fr}</style>'
const end = '<button>Send</button> <button type="reset">Reset</button></form><a href="/g/elsewhere">Elsewhere</a>'
const pages = {
  tabs: (type) => `${head}<form action="/g/sent"><insufferable-tabs aria-label="View"><button ${type} aria-controls="l">List</button><button ${type} aria-controls="g">Grid</button></insufferable-tabs><div id="l">${list()}</div><div id="g">${list()}</div>${end}<script type="module" src="/dist/components/tabs.js"></script>`,
  segmented: () => `${head}<form action="/g/sent"><fieldset class="segmented"><legend>View</legend><label><input type="radio" name="view" value="list" checked> List</label><label><input type="radio" name="view" value="grid"> Grid</label></fieldset>${list()}${end}`,
  sent: () => `${head}<p>Sent</p>`,
  elsewhere: () => `${head}<p>Elsewhere</p>`,
}

await probe('list or grid', async ({ page: first, base, engine, see, expect }) => {
  const browser = first.context().browser()
  const tab = engine === 'webkit' ? 'Alt+Tab' : 'Tab'
  const open = async (kind, { type = 'type="button"', ...options } = {}) => {
    const context = await browser.newContext(options)
    await context.route('**/g/**', (route) => route.fulfill({ contentType: 'text/html', body: pages[new URL(route.request().url()).pathname.split('/').pop()](type) }))
    const page = await context.newPage()
    await page.goto(`${base}/g/${kind}`)
    await page.waitForTimeout(300)
    return page
  }
  const grid = (page, kind) => (kind === 'tabs' ? page.getByRole('tab', { name: 'Grid' }) : page.locator('label', { hasText: 'Grid' }))
  const view = (page) => page.evaluate(() => document.querySelector('[role=tab][aria-selected=true]')?.textContent ?? document.querySelector('[name=view]:checked')?.value)
  const ticked = (page) => page.$$eval('[name=jar]', (all) => all.filter((b) => b.checkVisibility()).map((b) => b.checked))
  const sent = async (page) => { await page.getByRole('button', { name: 'Send' }).click(); await page.waitForTimeout(500); return decodeURIComponent(new URL(page.url()).search) }

  for (const kind of ['tabs', 'segmented']) {
    let page = await open(kind)
    see(`${kind} tree`, `\n${await page.locator('form').ariaSnapshot()}`)

    // Keys: from the control, one arrow, then where Tab goes.
    await (kind === 'tabs' ? page.getByRole('tab', { name: 'List' }) : page.getByRole('radio', { name: 'List' })).focus()
    const keys = {}
    for (const key of ['ArrowDown', 'ArrowUp', 'ArrowRight']) {
      await page.keyboard.press(key); await page.waitForTimeout(100)
      keys[key] = await view(page)
      if (key === 'ArrowDown') { await page.keyboard.press('ArrowUp') }
    }
    await page.keyboard.press(tab)
    keys.thenTab = await page.evaluate(() => `${document.activeElement.localName} ${document.activeElement.id || document.activeElement.value || ''}`)
    see(`${kind} keys`, keys)

    // One passage or two: tick a jar, change view, look for the tick.
    await page.context().close(); page = await open(kind)
    await page.getByRole('checkbox', { name: 'Champion' }).check()
    await grid(page, kind).click(); await page.waitForTimeout(200)
    const after = await ticked(page)
    see(`${kind} tick in List, then Grid`, after)
    expect(`${kind}: the tick is there in Grid`, after[0], kind === 'segmented')
    await page.getByRole('checkbox', { name: 'Vranja' }).check()
    see(`${kind} still here after choosing Grid`, page.url().replace(base, ''))
    see(`${kind} form sends`, await sent(page))

    await page.context().close(); page = await open(kind)
    await grid(page, kind).click(); await page.getByRole('button', { name: 'Reset' }).click(); await page.waitForTimeout(200)
    see(`${kind} view after Reset`, await view(page))

    await page.context().close(); page = await open(kind)
    await grid(page, kind).click()
    await page.getByRole('checkbox', { name: 'Meech' }).check()
    await page.reload(); await page.waitForTimeout(500)
    see(`${kind} after reload`, { view: await view(page), ticked: await ticked(page) })
    await grid(page, kind).click()
    await page.getByRole('link', { name: 'Elsewhere' }).click(); await page.waitForTimeout(300)
    await page.goBack(); await page.waitForTimeout(500)
    see(`${kind} after leaving and Back`, { view: await view(page), ticked: await ticked(page) })
    await page.context().close()

    page = await open(kind, { javaScriptEnabled: false })
    await page.locator(kind === 'tabs' ? 'button[aria-controls=g]' : 'label:has([value=grid])').click(); await page.waitForTimeout(500)
    see(`${kind} script off, Grid pressed`, page.url().replace(base, ''))
    await page.context().close()
  }
  // Script on, the markup with and without its type, inside a form: the element writes the type, so a tab chooses either way.
  for (const type of ['', 'type="button"']) {
    const page = await open('tabs', { type })
    await grid(page, 'tabs').click(); await page.waitForTimeout(200)
    expect(`tabs ${type || 'without type'} in a form, script on: selected, and where it is, after pressing Grid`, [await view(page), page.url().replace(base, '')], ['Grid', '/g/tabs'])
    await page.context().close()
  }
  for (const [type, want] of [['', '/g/sent?'], ['type="button"', '/g/tabs']]) {
    const page = await open('tabs', { type, javaScriptEnabled: false })
    await page.locator('button[aria-controls=g]').click(); await page.waitForTimeout(500)
    expect(`tabs ${type || 'without type'}, script off: where a tab leads`, page.url().replace(base, ''), want)
    await page.context().close()
  }
}, { engines: ['chromium', 'firefox', 'webkit'] })
