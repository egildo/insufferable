// Immediate switch, a choice that rewrites another question, and long names in the name. macOS.
import { probe } from './browser.mjs'
const data = (page) => page.evaluate(() => new URLSearchParams(new FormData(document.forms[0])).toString())

await probe('answers: switch, dependency, names', async ({ page, base, blank, see, ax, engine }) => {
  // 5. switch refused after a second, against the same checkbox sent by a button
  for (const kind of ['immediate', 'button']) {
    await blank(`<form><label><input type="checkbox" role="switch" name="remind"> Remind me</label><button name="go" value="1">Save</button></form>
      <script>const box = document.querySelector('input'), form = document.forms[0]
      const refuse = () => setTimeout(() => box.checked = !box.checked, 1000)
      ${kind === 'immediate' ? 'box.onchange = refuse' : 'form.onsubmit = e => { e.preventDefault(); refuse() }'}</script>`)
    const state = async () => `checked=${await page.isChecked('input')} data="${await data(page)}" busy=${await page.getAttribute('input', 'aria-busy')} ax=${await ax('label')} live=${await page.locator('[role=status],[role=alert],[aria-live]').count()}`
    await page.focus('input'); await page.keyboard.press('Space')
    see(`5 ${kind} just after Space`, await state())
    if (kind === 'button') { await page.locator('button').press('Enter') }
    await page.waitForTimeout(1300)
    see(`5 ${kind} after refusal`, await state())
    see(`5 ${kind} track colour`, await page.$eval('input', (e) => getComputedStyle(e).backgroundColor))
  }
  await blank(`<form action="/dev/index.html"><input type="checkbox" role="switch" name="on" checked><input type="checkbox" role="switch" name="off"><button>go</button></form>`)
  await page.click('button'); await page.waitForURL(/index/)
  see('5 submitted URL, checked and unchecked switch, no value', new URL(page.url()).search)
  await blank(`<input type="checkbox" role="switch" aria-label="S">`)
  await page.$eval('input', (e) => e.indeterminate = true)
  see('5 indeterminate switch in the tree (boundary)', await ax('input'))

  // 6. season rewrites variety
  const lists = { Autumn: ['Champion', 'Vranja', 'Bramley'], Winter: ['Ida', 'Vranja', 'Belle'] }
  for (const [kind, attrs] of [['dropdown', ''], ['size=3', 'size="3"']]) {
    await blank(`<form><select name="season"><option>Autumn</option><option>Winter</option></select><select name="variety" ${attrs} required></select><button type="reset">reset</button></form>
      <script>const L = ${JSON.stringify(lists)}, [s, v] = document.querySelectorAll('select')
      const fill = () => v.replaceChildren(...L[s.value].map(n => new Option(n))); fill(); s.onchange = fill</script>`)
    const state = async () => `data="${await data(page)}" valid=${await page.evaluate(() => document.forms[0].checkValidity())}`
    await page.selectOption('[name=variety]', 'Vranja'); see(`6 ${kind} chose Vranja`, await state())
    await page.selectOption('[name=season]', 'Winter'); see(`6 ${kind} season Winter (Vranja still offered)`, await state())
    await page.selectOption('[name=season]', 'Autumn'); await page.selectOption('[name=variety]', 'Bramley'); await page.selectOption('[name=season]', 'Winter'); see(`6 ${kind} Bramley then Winter (not offered)`, await state())
    await page.click('[type=reset]'); await page.waitForTimeout(100)
    see(`6 ${kind} reset`, `${await state()} options=${await page.$$eval('[name=variety] option', (o) => o.map((x) => x.value).join(','))}`)
  }
  // back button: the browser's restoration, script-filled against static options
  for (const filled of ['script', 'static']) {
    await blank(`<form action="/dev/index.html"><select name="season"><option>Autumn</option><option>Winter</option></select><select name="variety">${filled === 'static' ? '<option>Champion</option><option>Vranja</option><option>Bramley</option>' : ''}</select><input name="note"></form>
      ${filled === 'script' ? `<script>const L = ${JSON.stringify(lists)}, [s, v] = document.querySelectorAll('select'); const fill = () => v.replaceChildren(...L[s.value].map(n => new Option(n))); fill(); s.onchange = fill</script>` : ''}`)
    await page.selectOption('[name=season]', filled === 'script' ? 'Winter' : 'Autumn'); await page.selectOption('[name=variety]', filled === 'script' ? 'Belle' : 'Bramley'); await page.fill('[name=note]', 'typed')
    await page.evaluate(() => window.marker = 1)
    await page.goto(`${base}/dev/index.html`); await page.goBack(); await page.waitForTimeout(500)
    see(`6 back, ${filled} options`, `${await data(page)} options=${await page.$$eval('[name=variety] option', (o) => o.map((x) => x.value).join(','))} bfcache=${await page.evaluate(() => window.marker === 1)}`)
  }
  // hidden alone against a disabled fieldset
  for (const [how, attrs] of [['hidden, empty', 'hidden'], ['hidden, filled', 'hidden'], ['disabled, empty', 'disabled'], ['disabled, filled', 'disabled'], ['hidden+disabled, empty', 'hidden disabled']]) {
    await blank(`<form><fieldset ${attrs}><input name="dep" required ${how.endsWith('filled') ? 'value="x"' : ''}></fieldset><button>go</button></form><script>window.sent = 0; document.forms[0].onsubmit = e => { e.preventDefault(); sent++ }</script>`)
    await page.click('button')
    see(`6 ${how}`, `data="${await data(page)}" valid=${await page.evaluate(() => document.forms[0].checkValidity())} submitted=${await page.evaluate(() => sent)} focus=${await page.evaluate(() => document.activeElement.name || document.activeElement.localName)}`)
  }

  // 7. names of a choices row
  const row = (input, span, small, data) => `<fieldset class="choices"><legend>Amend</legend><label><input type="radio" name="s" ${input}> <span ${span}>By name</span> <small ${small}><code>#a p</code></small> <data ${data} value="4">4</data></label></fieldset>`
  for (const [kind, html] of [['as the kit writes it', row('', '', '', '')], ['title by labelledby, rest describedby', row('aria-labelledby="t" aria-describedby="d n"', 'id="t"', 'id="d"', 'id="n"')]]) {
    await blank(html)
    see(`7 ${kind}, Playwright's tree`, await ax('fieldset'))
    if (engine === 'chromium') {
      const cdp = await page.context().newCDPSession(page)
      const { nodes } = await cdp.send('Accessibility.getFullAXTree')
      see(`7 ${kind}, Chromium's own tree`, nodes.filter((n) => n.role?.value === 'radio').map((n) => ({ name: n.name?.value, description: n.description?.value })))
    }
    await page.locator('small').click(); see(`7 ${kind}, click on the description chooses`, await page.isChecked('input'))
    await blank(html); await page.locator('data').click(); see(`7 ${kind}, click on the count chooses`, await page.isChecked('input'))
  }
  const long = 'Paragraphs in this subsection, by place, including every appendix paragraph of the same kind'
  await blank(`<label>Scope <select><option>${long}</option></select></label><label>List <select size="2"><option>${long}</option></select></label><fieldset class="segmented"><legend>S</legend><label><input type="radio"> ${long}</label></fieldset>`)
  see('7 long names, select / list / segmented', await ax('body'))
})
