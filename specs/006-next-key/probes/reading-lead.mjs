// The trials the account of reading rests on: long lines, a panel that stays findable, tabs that follow the address,
// a card that is a list item, and the previous page that is out of reach.
import { probe } from './browser.mjs'

const command = 'node scale-recipe.mjs --fruit 1750 --sugar-ratio 0.8 --lemon 2 --tin 20x30 --print-shopping-list --out ~/kitchen/quince.txt'
const address = 'https://example.org/kitchen/archive/2026/november/quinces/membrillo-and-cotognata-compared-in-full-with-notes'
const table = '<table><tr><th>Variety</th><th>Origin</th></tr><tr><td>Champion</td><td>United States, by way of a long sentence that needs all the room there is in this table</td></tr></table>'
await probe('long lines at 320 px', async ({ page, blank, see, expect }) => {
  const width = () => page.evaluate(() => document.documentElement.scrollWidth)
  const column = async (css) => { await blank(`<style>${css}</style>${table}`); return page.$eval('td', (td) => Math.round(td.getBoundingClientRect().width)) }
  const kit = await column('')
  await blank(`<pre><code>${command}</code></pre>`); expect('as shipped the page is wider than the screen', await width() > 320, true)
  const rule = 'body { overflow-wrap: break-word } pre { white-space: pre-wrap }'
  for (const [name, html] of [['the command', `<pre><code>${command}</code></pre>`], ['the address', `<p>See <a href="#">${address}</a>.</p>`]]) { await blank(`<style>${rule}</style>${html}`); expect(`one inherited break-word: ${name}`, await width(), 320) }
  expect('the first column keeps its width', await column(rule), kit)
  see('and with anywhere it is', [kit, await column('body { overflow-wrap: anywhere }')])
}, { viewport: { width: 320, height: 600 } })

const tabs = (follow) => `<style>[role=tabpanel] { padding: 20px; border: 1px solid }</style><a id="to" href="#deep">See the recipe</a>
  <insufferable-tabs><button aria-controls="one">One</button><button aria-controls="two">Two</button></insufferable-tabs>
  <div id="one"><a href="#x">first</a></div><div id="two"><h2 id="deep">Deep</h2><a id="in" href="#y">second</a></div><button id="after">After</button>
  <script type="module" src="/dist/components/tabs.js"></script>${follow ? `<script type="module">
    const reveal = () => {
      const target = document.getElementById(decodeURIComponent(location.hash.slice(1)))
      const panel = target?.closest('[role=tabpanel][hidden]')
      if (!panel) return
      document.querySelector('[aria-controls="' + panel.id + '"]').click()
      target.scrollIntoView()
    }
    await customElements.whenDefined('insufferable-tabs')
    reveal()
    addEventListener('hashchange', reveal)
  </script>` : ''}`
for (const follow of [false, true]) {
  await probe(`a link into a closed panel, ${follow ? 'ten lines that follow the address' : 'as shipped'}`, async ({ page, base, blank, expect }) => {
    const shown = () => page.$eval('#two', (p) => p.checkVisibility())
    await blank(tabs(follow)); await page.waitForFunction(() => document.querySelector('#two').hidden)
    await page.click('#to'); await page.waitForTimeout(100); expect('the link shows it', await shown(), follow)
    await page.click('[aria-controls=one]'); await page.click('#to'); await page.waitForTimeout(100)
    expect('the same link again, the known hole', await shown(), false)
    await page.goto('about:blank'); await page.goto(`${base}/blank.html#deep`); await page.waitForFunction(() => document.querySelector('[role=tab]')); await page.waitForTimeout(150)
    expect('a fresh visit shows it', await shown(), follow)
    if (!follow) {
      const height = () => page.$eval('#two', (p) => p.getBoundingClientRect().height)
      expect('hidden: its height', await height(), 0)
      await page.evaluate(() => two.setAttribute('hidden', 'until-found')); expect('hidden="until-found": its height', await height(), 42)
    }
  })
}

await probe('a card that is a list item; the previous page', async ({ page, base, blank, expect }) => {
  const list = '<ul class="cards" style="list-style: none; margin: 0; padding: 0"><li class="card">Membrillo</li><li class="card">Cotognata</li></ul>'
  const edge = () => page.$eval('li', (li) => getComputedStyle(li).borderTopStyle)
  await blank(list); expect('li.card as shipped: its edge', await edge(), 'none')
  const css = await (await page.request.get(`${base}/dist/insufferable.css`)).text()
  const from = 'section, article, aside, div).card'
  if (!css.includes(from)) throw new Error('the card selector has changed')
  await page.route('**/dist/insufferable.css', (r) => r.fulfill({ contentType: 'text/css', body: css.replaceAll(from, 'section, article, aside, div, li).card') }))
  await blank(list); expect('with li in the selector', await edge(), 'solid')
  for (const [name, link, want] of [['published', '<a href="#before" aria-disabled="true" aria-label="Previous page">p</a>', '#before'], ['no href', '<a role="link" aria-disabled="true" aria-label="Previous page">p</a>', '']]) {
    await blank(`<nav aria-label="Pages"><ol class="pagination"><li>${link}</li></ol></nav>`); await page.click('li a', { force: true })
    expect(`${name}: a click leads to`, await page.evaluate(() => location.hash), want)
  }
})
