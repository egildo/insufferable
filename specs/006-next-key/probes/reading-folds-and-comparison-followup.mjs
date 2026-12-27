// Follow-ups: what an app or a page can do for the tabs without touching the element; text fragments; where the heading sits.
import { execFileSync } from 'node:child_process'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { probe } from './browser.mjs'

const countries = [['pt', 'Portugal'], ['it', 'Italy'], ['es', 'Spain']]
const tail = '<p>after</p>'.repeat(40)
const tabs = `<a id="go" href="#es">Spain</a><insufferable-tabs aria-label="Country">${countries.map(([k, n]) => `<button type="button" aria-controls="${k}">${n}</button>`).join('')}</insufferable-tabs>${countries.map(([k, n]) => `<section id="${k}"><p>${n} passage.${k === 'es' ? ' Dulce de membrillo.' : ''}</p></section>`).join('')}<script type="module" src="/dist/components/tabs.js"></script>`
// Thirteen lines of an app: give a hidden panel back its until-found, and choose its tab when the browser asks.
const app = `<script type="module">
  await customElements.whenDefined('insufferable-tabs')
  const panels = [...document.querySelectorAll('[role=tabpanel]')]
  const keep = () => panels.forEach((p) => { if (p.getAttribute('hidden') === '') p.setAttribute('hidden', 'until-found') })
  panels.forEach((p) => {
    new MutationObserver(keep).observe(p, { attributeFilter: ['hidden'] })
    p.addEventListener('beforematch', () => document.getElementById(p.getAttribute('aria-labelledby')).click())
  })
  keep()
</script>`
const refusing = `<script type="module">document.addEventListener('command', (e) => e.preventDefault(), true)</script>`
const paper = '<style>@media print { [role=tabpanel][hidden] { display: block; content-visibility: visible } }</style>'

await probe('reading folds: follow-up', async ({ page, base, blank, see, engine }) => {
  const now = () => page.evaluate(() => ({
    selected: document.querySelector('[aria-selected=true]')?.textContent,
    shown: [...document.querySelectorAll('section')].filter((s) => s.checkVisibility({ contentVisibilityAuto: true }) && getComputedStyle(s).contentVisibility !== 'hidden').map((s) => s.id),
    hidden: document.getElementById('es').getAttribute('hidden'), y: Math.round(scrollY),
  }))
  for (const [label, extra] of [['app repair', app], ['app repair, app refuses the tab', app + refusing]]) {
    await blank(tabs + extra + tail); await page.waitForTimeout(400)
    see(`${label} · before`, await now())
    await page.click('#go'); await page.waitForTimeout(400)
    see(`${label} · after the link`, await now())
  }

  await blank(tabs + paper); await page.waitForTimeout(400)
  await page.emulateMedia({ media: 'print' })
  see('tabs + print rule · shown in print media', (await now()).shown)
  if (engine === 'chromium') {
    for (const [label, extra] of [['tabs as shipped', ''], ['tabs + print rule', paper]]) {
      await blank(tabs + extra); await page.waitForTimeout(400)
      const file = join(tmpdir(), 'reading-folds-followup.pdf')
      await page.pdf({ path: file })
      see(`${label} · pdf text`, execFileSync('pdftotext', ['-layout', file, '-']).toString().replace(/\n+/g, ' / ').replace(/ +/g, ' '))
    }
  }
  await page.emulateMedia({ media: null })

  // A text fragment is not Find. It is only the nearest thing a probe can observe.
  const lead = '<p>x</p>'.repeat(40)
  for (const [label, html] of [
    ['closed details', '<details><summary>Spain</summary><div>Dulce de membrillo.</div></details>'],
    ['until-found', '<div hidden="until-found">Dulce de membrillo.</div>'],
    ['plain text (control)', '<div>Dulce de membrillo.</div>'],
  ]) {
    await page.goto('about:blank'); await blank(lead + html + lead); await page.goto('about:blank')
    await page.goto(`${base}/blank.html#:~:text=membrillo`); await page.waitForTimeout(700)
    see(`text fragment, ${label}`, await page.evaluate(() => ({ y: Math.round(scrollY), open: document.querySelector('details')?.open, hidden: document.querySelector('[hidden]')?.getAttribute('hidden') })))
  }

  if (engine === 'chromium') {
    await blank('<details><summary><h3>In a summary</h3></summary>x</details><button><h3>In a button (control)</h3></button>')
    const cdp = await page.context().newCDPSession(page)
    const { nodes } = await cdp.send('Accessibility.getFullAXTree')
    const by = new Map(nodes.map((n) => [n.nodeId, n]))
    const parent = (n) => { let p = by.get(n.parentId); while (p?.ignored) p = by.get(p.parentId); return p?.role?.value }
    see('headings and their parent in the tree', nodes.filter((n) => n.role?.value === 'heading').map((n) => `${n.name.value} <- ${parent(n)} ignored=${n.ignored}`))
  }
})
