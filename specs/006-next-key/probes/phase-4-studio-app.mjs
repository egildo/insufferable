// A light-tree app from the same parts; the app draws the tree and the log again while a person works.
import { probe } from './browser.mjs'
const lines = (n, from = 0) => Array.from({ length: n }, (_, i) => `<li><time datetime="10:${String((from + i) % 60).padStart(2, '0')}">10:${String((from + i) % 60).padStart(2, '0')}</time> <span>Line ${from + i}</span></li>`).join('')
export const html = `<style>body{margin:0} insufferable-shell{block-size:100dvh}</style>
<insufferable-shell>
 <insufferable-toolbar class="dock" aria-orientation="vertical" aria-label="Left panes">
  <button aria-expanded="true" aria-controls="structure">Structure</button>
  <button aria-expanded="false" aria-controls="logp">Log</button>
 </insufferable-toolbar>
 <aside class="pane" id="structure" aria-labelledby="st"><header><h2 id="st">Structure</h2><button type="button" class="plain" aria-label="Close Structure" commandfor="structure" command="--close" interestfor="hint">x</button></header>
  <insufferable-tree aria-labelledby="st"></insufferable-tree></aside>
 <insufferable-splitter aria-controls="structure"></insufferable-splitter>
 <aside class="pane" id="logp" aria-labelledby="lt" tabindex="0" hidden><header><h2 id="lt">Log</h2></header><div role="log" aria-live="off" aria-label="Run"><ol class="log">${lines(60)}</ol></div></aside>
 <insufferable-splitter aria-controls="logp"></insufferable-splitter>
 <main class="pane" aria-labelledby="dt"><header><h1 id="dt">Doc</h1></header><p>Page</p></main>
 <insufferable-splitter aria-controls="values"></insufferable-splitter>
 <aside class="pane" id="values" aria-labelledby="vt"><header><insufferable-tabs class="pill" aria-label="Values" id="vt"><button aria-controls="p1">Props</button><button aria-controls="p2">Notes</button></insufferable-tabs></header>
  <div id="p1"><fieldset class="properties"><legend>Type</legend>
   <div class="property"><input type="checkbox" aria-label="Declare importo" checked><label for="amount">importo</label><input id="amount" value="130,72 €" aria-describedby="hintw conflict"><button type="button" class="plain" aria-label="Reset importo" interestfor="hint">r</button><p id="hintw"><small>from <code>body</code></small></p>
    <div role="alert" class="warn" id="conflict"><p>Changed elsewhere to <data value="131.04">131,04 €</data></p><div><button type="button" class="plain" commandfor="amount" command="--accept">Take theirs</button><button type="button" class="plain" commandfor="amount" command="--dismiss">Keep mine</button></div></div></div>
   <div class="property"><label for="face">font-family</label><insufferable-combobox results="Results: {n}" empty="None"><input id="face" list="faces" aria-describedby="facew"></insufferable-combobox><datalist id="faces"><option value="Archivo"><option value="Source Sans 3"><option value="IBM Plex Serif"></datalist><button type="button" class="plain" aria-label="Reset font-family">r</button><p id="facew"><small>inherited</small></p></div>
  </fieldset></div>
  <div id="p2"><label>Note <textarea id="note"></textarea></label></div>
 </aside>
 <insufferable-toolbar class="dock" aria-orientation="vertical" aria-label="Right panes"><button aria-expanded="true" aria-controls="values">Values</button></insufferable-toolbar>
</insufferable-shell>
<insufferable-tooltip id="hint" popover="hint">A short hint about this button</insufferable-tooltip>`
export async function mount(page, blank) {
  await blank(html)
  await page.evaluate(async () => {
    const open = { a: true, b: true }, sel = { k: 'a1' }
    const node = (k, name, kids) => `<li data-k="${k}" aria-selected="${sel.k === k}"${kids ? ` aria-expanded="${open[k]}"` : ''}><span><small class="tag">P</small> <span>${name}</span></span>${kids ? `<ul>${kids}</ul>` : ''}</li>`
    window.rev = 0
    const tree = document.querySelector('insufferable-tree')
    window.draw = () => { window.rev++; tree.innerHTML = `<ul>${node('a', 'Alpha ' + window.rev, node('a1', 'Bravo') + node('a2', 'Charlie'))}${node('b', 'Delta', node('b1', 'Echo'))}</ul>` }
    window.draw()
    await Promise.all(['toolbar', 'tree', 'tabs', 'splitter', 'shell', 'combobox', 'tooltip'].map((n) => import(`/dist/components/${n}.js`)))
    document.addEventListener('command', (e) => {
      const k = e.source?.dataset?.k
      if (e.command === '--select') sel.k = k
      if (e.command === '--expand' && k) open[k] = e.source.getAttribute('aria-expanded') !== 'true'
      if (e.command === '--close') { const b = document.querySelector(`insufferable-toolbar button[aria-controls="${e.target.id}"]`); b.click(); b.focus() }
      if (e.command === '--accept' || e.command === '--dismiss') { const f = e.target; if (e.command === '--accept') f.value = document.querySelector('#conflict data').textContent; f.setAttribute('aria-describedby', 'hintw'); f.focus(); document.getElementById('conflict').remove() }
    }, true)
    // log.md's following, box = the pane
    const box = document.getElementById('logp')
    let atEnd = true, last = 0
    box.style.overflowAnchor = 'none'
    const follow = () => {
      if (box.clientHeight && box.scrollTop < last && box.scrollHeight - box.scrollTop - box.clientHeight >= 2) atEnd = false
      if (atEnd) { box.scrollTop = box.scrollHeight; if (box.clientHeight) last = box.scrollTop }
    }
    box.addEventListener('scroll', () => {
      const end = box.scrollHeight - box.scrollTop - box.clientHeight < 2
      atEnd = end || (atEnd && box.scrollTop >= last)
      last = box.scrollTop
      box.style.overflowAnchor = atEnd ? 'none' : ''
    })
    new ResizeObserver(follow).observe(box)
    window.n = 60
    window.add = (k) => { const ol = box.querySelector('ol'); for (let i = 0; i < k; i++) ol.insertAdjacentHTML('beforeend', `<li><time datetime="11:00">11:00</time> <span>Line ${window.n++}</span></li>`); follow() }
  })
}
export const logAt = (page) => page.evaluate(() => { const b = document.getElementById('logp'); return { top: Math.round(b.scrollTop), toEnd: Math.round(b.scrollHeight - b.scrollTop - b.clientHeight), shown: b.checkVisibility() } })
const settle = (page) => page.waitForTimeout(150)

if (process.argv[1].endsWith('phase-4-studio-app.mjs')) for (const width of [1280, 390]) await probe(`log in a pane, ${width}`, async ({ page, blank, see }) => {
  for (const reader of ['follows', 'has gone up']) {
    await mount(page, blank)
    const toggle = async () => { await page.locator('button[aria-controls=logp]').click(); await settle(page) }
    await toggle()
    see(`${reader}: opened`, await logAt(page))
    if (reader === 'has gone up') { const b = await page.locator('#logp').boundingBox(); await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2); await page.mouse.wheel(0, -400); await page.waitForTimeout(500); see(`${reader}: after wheel`, await logAt(page)) }
    if (width === 1280) await toggle(); else { await page.keyboard.press('Escape'); await settle(page) }
    await page.evaluate(() => window.add(5))
    await toggle()
    see(`${reader}: reopened after 5 lines`, await logAt(page))
    await page.evaluate(() => window.add(5)); await settle(page)
    see(`${reader}: 5 more while open`, await logAt(page))
  }
}, { engines: process.argv[2]?.split(',') ?? ['chromium'], viewport: { width, height: 500 } })
