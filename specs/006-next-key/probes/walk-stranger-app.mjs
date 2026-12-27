// examples/app: what an author copying from the kit's documents gets wrong under the app's own prefix.
// It serves the build already in examples/app (untracked; made before 0.5.5's latest commits) and builds nothing.
import { probe } from './browser.mjs'
import { fileURLToPath } from 'node:url'

const shot = fileURLToPath(new URL('./walk-stranger-glyphs.png', import.meta.url))
const css = '<link rel="stylesheet" href="/examples/app/insufferable.css">'
const script = (at) => `<script type="module" src="${at}"></script>`
const tabs = (tag) => `<${tag} id="views" aria-label="Fruit"><button aria-controls="a">Apple</button><button aria-controls="p">Pear</button></${tag}><div id="a">An apple.</div><div id="p">A pear.</div>`
const marks = `<insufferable-table></insufferable-table><table aria-label="t"><thead><tr><th aria-sort="ascending"><button>Ascending</button></th><th aria-sort="descending"><button>Descending</button></th><th><button>Unsorted</button></th></tr></thead></table>`

await probe('an app under its own prefix', async ({ page, base, engine, blank, see, expect }) => {
  const key = (k) => page.keyboard.press(k === 'Tab' && engine === 'webkit' ? 'Alt+Tab' : k)
  const warnings = []
  page.on('console', (m) => { if (m.type() === 'warning' || m.type() === 'error') warnings.push(m.text()) })
  const open = async (html) => { warnings.length = 0; await blank(css + html, { css: false }); await page.waitForTimeout(400) }
  const state = (tag) => page.evaluate((tag) => [document.querySelector(tag).getAttribute('role'), document.querySelector('#p').hidden], tag)

  await open(tabs('quince-tabs') + script('/examples/app/components/tabs.js'))
  expect('control: quince-tabs with the app script gets a role and hides the second panel', await state('quince-tabs'), ['tablist', true])
  await open(tabs('insufferable-tabs') + script('/examples/app/components/tabs.js'))
  see('the documents\' tag with the app script: role, second panel hidden, console', [...await state('insufferable-tabs'), warnings.length])
  await open(tabs('quince-tabs') + script('/dist/components/tabs.js'))
  see('the app\'s tag with the documents\' script path: role, second panel hidden, console', [...await state('quince-tabs'), warnings.length])

  for (const match of ['quince-tabs#views', 'insufferable-tabs#views']) {
    await open(tabs('quince-tabs') + script('/examples/app/components/tabs.js') + `<script>window.heard = 0; document.addEventListener('command', (e) => { if (e.command !== '--select' || !e.target.matches('${match}')) return; e.preventDefault(); heard++ }, { capture: true })</script>`)
    await page.getByRole('tab', { name: 'Pear' }).click()
    see(`the manual's controlled listener matching ${match}: app heard, tab selected anyway`, await page.evaluate(() => [heard, document.querySelectorAll('button')[1].getAttribute('aria-selected')]))
  }

  await open(tabs('quince-tabs') + `<script type="module">import { commands } from 'insufferable/commands.js'; window.ran = commands</script>`)
  see('the manual\'s import of insufferable/commands.js, no import map: ran, console', await page.evaluate(() => Boolean(window.ran)))

  await open('<quince-icon name="heart"></quince-icon>' + script('/examples/app/components/icon.js'))
  see('an icon the app did not name: console', warnings)

  // The stylesheet's own marks are Tabler characters: is each in the font it asks for?
  for (const sheet of ['dist', 'examples/app']) {
    await blank(`<link rel="stylesheet" href="/${sheet === 'dist' ? 'dist' : sheet}/insufferable.css"><insufferable-table><table aria-label="t"><thead><tr><th aria-sort="ascending"><button>Ascending</button></th><th aria-sort="descending"><button>Descending</button></th></tr></thead></table></insufferable-table><nav class="breadcrumb" aria-label="b"><ol><li><a href="#">Home</a></li><li><a href="#">Recipes</a></li></ol></nav>`.replaceAll('insufferable-table', sheet === 'dist' ? 'insufferable-table' : 'quince-table'), { css: false })
    await page.evaluate(() => document.fonts.ready); await page.waitForTimeout(300)
    see(`${sheet}: sort mark`, await page.evaluate(() => { const s = getComputedStyle(document.querySelector('th button'), '::after'); return [s.fontFamily, s.content.codePointAt(1).toString(16)] }))
    if (engine === 'chromium') await page.screenshot({ path: shot.replace('.png', `-${sheet === 'dist' ? 'kit' : 'app'}.png`), clip: { x: 0, y: 0, width: 520, height: 110 } })
  }

  const app = async () => { await page.goto(`${base}/examples/app/index.html`); await page.waitForFunction(() => customElements.get('quince-tabs') && customElements.get('quince-menu')) }
  const focus = () => page.evaluate(() => { const e = document.activeElement; return e === document.body ? 'body' : (e.getAttribute('aria-label') || e.textContent.trim()).slice(0, 30) })

  await app()
  await page.getByRole('button', { name: 'Remove Preserve' }).focus(); await key('Enter'); await page.waitForTimeout(200)
  see('example: remove a label from the keyboard: labels left, focus', [await page.locator('#labels li').count(), await focus()])

  await app()
  await page.getByRole('tab', { name: /Notes/ }).focus(); await key('Enter')
  await page.getByRole('link', { name: 'See the recipe' }).focus(); await key('Enter'); await page.waitForTimeout(300)
  see('example: "See the recipe": hash, recipe panel visible, focus', [new URL(page.url()).hash, await page.locator('#recipes').isVisible(), await focus()])

  await app()
  await page.getByRole('button', { name: 'Discard the draft' }).focus(); await key('Enter')
  await page.getByRole('button', { name: 'Discard', exact: true }).focus(); await key('Enter'); await page.waitForTimeout(300)
  see('example: after Discard: dialog value, draft text still there, focus', [await page.$eval('#discard', (d) => d.returnValue), await page.getByText('Next time, less sugar').isVisible(), await focus()])

  await app()
  await page.getByRole('tab', { name: /Pantry/ }).focus(); await key('Enter')
  await page.getByLabel('Name').focus(); await page.keyboard.type('Portugal'); await key('Enter'); await page.waitForTimeout(600)
  see('example: add a variety: url query, pantry visible, name kept', [new URL(page.url()).search, await page.locator('#pantry').isVisible(), await page.getByLabel('Name').inputValue().catch(() => 'hidden')])
})
