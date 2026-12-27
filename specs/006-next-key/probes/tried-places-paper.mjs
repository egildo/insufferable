// elements/places.md, "Disclosure, on paper": the case on the kit as built, then places-paper.patch.
// COPY names a folder made with mktemp: `git archive cda1976`, places-ready.patch, places-paper.patch, places-reach.patch,
// `notOurs` added to src/keys.ts, `pnpm build`. Its stylesheet is served in place of the repository's.
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { probe } from './browser.mjs'

const copy = process.env.COPY
if (!copy) throw new Error('COPY names the folder of the patched build')
const css = readFileSync(join(copy, 'dist/insufferable.css'), 'utf8')
if (!css.includes('details-content')) throw new Error('the copy was built without the change')

const bare = (id, more = '') => `<details id="${id}" ${more}><summary>${id}</summary>Words of ${id}.</details>`
const html = `<p>start</p>${bare('closed')}<p>-</p>${bare('open', 'open')}<p>-</p>
<details id="outer"><summary>outer</summary><p>Outer words.</p><details id="inner"><summary>inner</summary><p id="deep">Deep words.</p></details></details><p>-</p>
${bare('t1')}${bare('t2')}<p>-</p>${bare('g1', 'name="g" open')}${bare('g2', 'name="g"')}<p>-</p>
<details id="answers" class="answers"><summary>answers</summary>The answer.</details><p>-</p>
<details id="counted"><summary>Spain <data value="3">3</data></summary><p>x</p></details>`
const keep = '<style>@media print { .answers::details-content { content-visibility: hidden } }</style>'
const ids = ['closed', 'open', 'outer', 'inner', 't1', 't2', 'g1', 'g2', 'answers']

for (const after of [false, true]) await probe(`on paper, ${after ? 'patched' : 'as built'}`, async ({ page, blank, expect, see }) => {
  if (after) await page.route('**/dist/insufferable.css', (r) => r.fulfill({ contentType: 'text/css', body: css }))
  await blank(html + keep); await page.evaluate(() => document.fonts.ready)
  const read = () => page.evaluate((ids) => ({
    // a fold "shows" when what follows its summary takes part in rendering
    shows: ids.filter((id) => { const d = document.getElementById(id), n = [...d.childNodes].find((n) => n.nodeName !== 'SUMMARY' && n.textContent.trim()); const r = document.createRange(); r.selectNodeContents(n.nodeType === 3 ? n : n.firstChild); return d.checkVisibility() && (n.nodeType === 3 ? d.offsetHeight - d.querySelector('summary').offsetHeight > 20 : n.checkVisibility()) }),
    open: ids.filter((id) => document.getElementById(id).open),
    height: Object.fromEntries(ids.map((id) => [id, Math.round(document.getElementById(id).getBoundingClientRect().height)])),
    count: (() => { const d = document.querySelector('#counted data'), s = getComputedStyle(d); return [d.offsetWidth, d.offsetHeight, d.offsetLeft, s.marginInlineStart] })(),
  }), ids)
  const screen = await read()
  await page.emulateMedia({ media: 'print' }); await page.waitForTimeout(200)
  const paper = await read()
  see('screen', screen.height); see('paper', paper.height); see('paper shows', paper.shows)
  expect('on the screen only what is open shows', screen.shows, ['open', 'g1'])
  expect('on paper every fold but the kept one shows', paper.shows, ids.filter((id) => id !== 'answers'))
  expect('paper opens nothing: the open attributes stand, the name group too', paper.open, ['open', 'g1'])
  expect('bare words: as tall closed as open', paper.height.closed, paper.height.open)
  expect('the fold kept shut is as tall as on screen', paper.height.answers, screen.height.answers)
  expect('neighbour: the count in a summary is the same on paper', paper.count, screen.count)
  await page.emulateMedia({ media: 'screen' }); await page.waitForTimeout(200)
  expect('back on screen, as before', await read(), screen)
})

// The price the plan states: six short folds and one holding 300 rows. Chromium's PDF only.
for (const after of [false, true]) await probe(`PDF pages, ${after ? 'patched' : 'as built'}`, async ({ page, blank, expect }) => {
  if (after) await page.route('**/dist/insufferable.css', (r) => r.fulfill({ contentType: 'text/css', body: css }))
  await blank(Array.from({ length: 6 }, (_, i) => `<details><summary>Fold ${i}</summary><p>Short.</p></details>`).join('') + `<details><summary>Log</summary><table><tbody>${Array.from({ length: 300 }, (_, i) => `<tr><td>row ${i + 1}</td><td>16:0${i % 10}</td><td>file moved</td></tr>`).join('')}</tbody></table></details>`)
  const pdf = (await page.pdf({ format: 'A4', margin: { top: '15mm', bottom: '15mm', left: '15mm', right: '15mm' } })).toString('latin1')
  expect('pages', pdf.match(/\/Type\s*\/Page\b/g).length, after ? 14 : 1)
}, { engines: ['chromium'] })

// The plan's trap, and its keep-shut recipe written the other likely way.
await probe('the @scope trap', async ({ page, blank, see }) => {
  await blank('<style>@scope (:root) { @media print { details::details-content { content-visibility: visible } } }</style><details id="d"><summary>s</summary><p id="p">x</p></details>', { css: false })
  await page.emulateMedia({ media: 'print' }); await page.waitForTimeout(200)
  see('inside @scope, the words show on paper', await page.evaluate(() => [p.checkVisibility(), getComputedStyle(d, '::details-content').contentVisibility]))
})

// The room below a fold that is kept shut: two ways for the app's line to take it back.
await probe('keep shut, two ways', async ({ page, blank, expect }) => {
  await page.route('**/dist/insufferable.css', (r) => r.fulfill({ contentType: 'text/css', body: css }))
  for (const [how, rule, want] of [['the plan', '.answers::details-content { content-visibility: hidden }', false], ['with no room', '.answers::details-content { content-visibility: hidden } .answers:not([open]) { padding-block-end: 0 }', true]]) {
    await page.emulateMedia({ media: 'screen' })
    await blank(`<style>@media print { ${rule} }</style><details id="a" class="answers"><summary>answers</summary>The answer.</details>`); await page.evaluate(() => document.fonts.ready)
    const screen = await page.evaluate(() => a.offsetHeight)
    await page.emulateMedia({ media: 'print' }); await page.waitForTimeout(200)
    expect(`${how}: as tall on paper as on screen`, await page.evaluate(() => a.offsetHeight) === screen, want)
  }
})
