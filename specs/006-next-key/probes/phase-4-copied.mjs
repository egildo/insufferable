// Three samples taken from the documents by script, nothing retyped, and used: the manual's listbox, the splitter, the
// log's script. Each was seen to fail on the documents as they stood at wave 8.
import { readFileSync } from 'node:fs'
import { stripTypeScriptTypes } from 'node:module'
import { probe } from './browser.mjs'

const fences = (file, lang) => [...readFileSync(new URL(`../../../${file}`, import.meta.url), 'utf8').matchAll(/^( *)```(\w+)\n([\s\S]*?)^ *```/gm)]
  .filter((found) => found[2] === lang).map((found) => found[3].replace(new RegExp(`^${found[1]}`, 'gm'), ''))
const splitter = '<script type="module" src="/dist/components/splitter.js"></script>'

await probe('copied from the documents', async ({ page, blank, see, expect, engine }) => {
  await page.setViewportSize({ width: 1100, height: 500 })

  // The manual's listbox, section 6: the one tab stop follows the choice, whoever wrote it.
  const listbox = fences('manual.md', 'html').find((html) => html.includes('<quince-listbox'))
  const script = stripTypeScriptTypes(fences('manual.md', 'ts')[0]).replaceAll("from './", "from '/dist/")
  const open = async () => {
    await blank(`${listbox}<button id="after">after</button><script type="module">${script}</script>`)
    await page.waitForFunction(() => customElements.get('quince-listbox'))
  }
  const stops = () => page.evaluate(() => [...document.querySelectorAll('quince-listbox > div')].map((option) => option.tabIndex))
  await open()
  await page.locator('quince-listbox > div').nth(1).click()
  expect('listbox: the stop follows a click', await stops(), [-1, 0, -1])
  await page.locator('#after').focus()
  await page.keyboard.press(engine === 'webkit' ? 'Alt+Shift+Tab' : 'Shift+Tab')
  expect('listbox: Shift+Tab lands on the chosen one', await page.evaluate(() => document.activeElement.textContent.includes('Giulio')), true)
  await open()
  await page.evaluate(() => { const [first, second] = document.querySelectorAll('quince-listbox > div'); first.setAttribute('aria-selected', 'false'); second.setAttribute('aria-selected', 'true') })
  expect('listbox: the stop follows what the app writes', await stops(), [-1, 0, -1])

  // The splitter: as written; outside the shell with what the document says the app gives; and with nothing given.
  const sample = fences('src/components/splitter.md', 'html')[0].replace('…</aside>', '<h2 id="structure-title">Structure</h2><p>Paola Esempio, envelope and name</p></aside>').replace('…</main>', '<p>The document</p></main>')
  const bare = sample.replace(/<\/?insufferable-shell>/g, '')
  const measure = () => page.evaluate(() => { const width = (at) => Math.round(document.querySelector(at).getBoundingClientRect().width); return { pane: width('#structure'), splitter: width('insufferable-splitter') } })
  const row = '<style>.row{display:flex;gap:var(--ins-shell-gap)} .row>aside.pane{flex:none;min-inline-size:200px;max-inline-size:400px} .row>main{flex:1}</style>'
  for (const [name, html, from, to] of [['as written', splitter + sample, 233, 521], ['in a row of the app\'s', `${splitter}${row}<div class="row">${bare}</div>`, 200, 400]]) {
    await blank(html); await page.waitForFunction(() => document.querySelector('insufferable-splitter[role]'))
    await page.locator('insufferable-splitter').focus()
    await page.keyboard.press('Home'); const small = await measure()
    await page.keyboard.press('End'); const large = await measure()
    see(`splitter ${name}`, { small, large })
    expect(`splitter ${name}: Home and End are the two widths`, [small.pane, large.pane], [from, to])
    expect(`splitter ${name}: it can be seen and pressed`, small.splitter > 0, true)
  }
  await blank(bare); await page.evaluate(() => 0); const before = await measure()
  await blank(splitter + bare); await page.waitForFunction(() => document.querySelector('insufferable-splitter[role]'))
  await page.locator('insufferable-splitter').focus(); await page.keyboard.press('End')
  expect('splitter with no two widths: the pane is as without it', (await measure()).pane, before.pane)

  // The log: its lines grow after the last one was added, as when the web font lands.
  await blank(`<style>#run{block-size:120px;overflow:auto}</style>${fences('src/components/log.md', 'html')[1]}<script type="module">${fences('src/components/log.md', 'js')[0]}
    window.add = (n) => { for (let i = 0; i < n; i += 1) { document.querySelector('ol.log').insertAdjacentHTML('beforeend', '<li><time datetime="10:42">10:42</time> <span>Line</span></li>'); follow() } }</script>`)
  await page.waitForFunction(() => window.add)
  const gap = () => page.evaluate(() => { const box = document.getElementById('run'); return Math.round(box.scrollHeight - box.scrollTop - box.clientHeight) })
  await page.evaluate(() => add(30)); await page.waitForTimeout(300)
  await page.evaluate(() => { document.querySelector('ol.log').style.lineHeight = '2.4' }); await page.waitForTimeout(300)
  expect('log: it rests at its end when its lines grow', await gap(), 0)
  await page.locator('#run').hover(); await page.mouse.wheel(0, -300); await page.waitForTimeout(300)
  const up = await gap()
  await page.evaluate(() => { document.querySelector('ol.log').style.lineHeight = '2.6' }); await page.waitForTimeout(300)
  expect('log: a reader who has gone up is left there', up > 0 && (await gap()) > 0, true)
})
