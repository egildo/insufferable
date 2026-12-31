// Closed folds on paper: a print rule (A), a script on beforeprint (B), neither (control), and one fold kept closed on purpose.
// The Chromium PDF of A is left in the OS temp folder as fold-paper-a*.pdf, to be looked at.
import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { probe } from './browser.mjs'

const quiz = readFileSync(new URL('../recipes/all-or-one-part.md', import.meta.url), 'utf8').match(/```css\n([\s\S]*?)```/)[1]
const long = Array.from({ length: 70 }, (_, i) => `<p>Long step ${i + 1}. Stir from the bottom of the pan.</p>`).join('') + '<p>Lastword.</p>'
const words = ['Closedword', 'Openword', 'Outerword', 'Innerword', 'Firstword', 'Secondword', 'Lastword']
const folds = `<details id="closed"><summary>A closed fold</summary><p>Closedword.</p></details>
<details id="open" open><summary>An open fold</summary><p>Openword.</p></details>
<details id="outer"><summary>An outer fold</summary><p>Outerword.</p><details id="inner"><summary>An inner fold</summary><p>Innerword.</p></details></details>
<details id="g1" name="g" open><summary>Group, first</summary><p>Firstword.</p></details>
<details id="g2" name="g"><summary>Group, second</summary><p>Secondword.</p></details>
<details id="long"><summary>A fold longer than a page</summary>${long}</details>`
const media = (body) => `<style>@media print { ${body} }</style>`
const A = {
  'A, both declarations': media('details::details-content { content-visibility: visible; display: block }'),
  'A, content-visibility only': media('details::details-content { content-visibility: visible }'),
  'A, display only': media('details::details-content { display: block }'),
  'control, neither': '',
}
const naive = `<script>
let shut = []
addEventListener('beforeprint', () => { shut = [...document.querySelectorAll('details:not([open])')]; for (const d of shut) d.open = true })
addEventListener('afterprint', () => { for (const d of shut) d.open = false })
</script>`
// The same, with the group names taken off while printing.
const unnamed = `<script>
let shut = [], named = []
addEventListener('beforeprint', () => {
  named = [...document.querySelectorAll('details[name]')].map((d) => [d, d.getAttribute('name')])
  for (const [d] of named) d.removeAttribute('name')
  shut = [...document.querySelectorAll('details:not([open])')]; for (const d of shut) d.open = true
})
addEventListener('afterprint', () => { for (const d of shut) d.open = false; for (const [d, name] of named) d.setAttribute('name', name) })
</script>`

const shown = (page) => page.evaluate((words) => Object.fromEntries(words.map((w) => [w, [...document.querySelectorAll('p')].some((p) => p.textContent.endsWith(`${w}.`) && p.checkVisibility() && p.getBoundingClientRect().height > 0)])), words)
const missing = async (page) => Object.entries(await shown(page)).filter(([, v]) => !v).map(([w]) => w)
const open = (page) => page.$$eval('details', (all) => all.filter((d) => d.open).map((d) => d.id))
const pdf = async (page, name) => {
  const file = join(tmpdir(), name)
  await page.pdf({ path: file, format: 'A4', margin: { top: '15mm', bottom: '15mm', left: '15mm', right: '15mm' } })
  const text = execFileSync('pdftotext', ['-layout', file, '-']).toString()
  return words.filter((w) => !text.includes(w))
}

await probe('fold on paper', async ({ page, blank: own, see, expect, engine }) => {
  // The rules and the script are tried on the platform alone: the kit's stylesheet has the print rule, and would hide what each one does.
  const blank = (html) => own(html, { css: false })
  await blank(folds)
  see('supports ::details-content', await page.evaluate(() => CSS.supports('selector(details::details-content)')))

  console.log(' -- A and the control')
  for (const [name, css] of Object.entries(A)) {
    await blank(css + folds)
    await page.emulateMedia({ media: 'print' }); await page.waitForTimeout(200)
    const gone = await missing(page); see(`${name} · missing in print media`, gone)
    const all = words.filter((w) => w !== 'Openword' && w !== 'Firstword')
    if (name === 'control, neither') expect(`${name}: closed words are missing`, gone, all)
    if (name === 'A, both declarations') expect(`${name}: nothing missing`, gone, [])
    if (engine === 'chromium') see(`${name} · missing from the pdf`, await pdf(page, `fold-paper-${name.replace(/\W+/g, '-')}.pdf`))
    await page.emulateMedia({ media: 'screen' })
    expect(`${name}: the screen is untouched`, (await missing(page)).length, all.length)
  }

  console.log(' -- B, events dispatched by hand')
  for (const [name, script] of [['B, naive', naive], ['B, names taken off', unnamed]]) {
    await blank(folds + script)
    const before = await open(page)
    await page.evaluate(() => dispatchEvent(new Event('beforeprint'))); await page.waitForTimeout(200)
    await page.emulateMedia({ media: 'print' }); await page.waitForTimeout(100)
    see(`${name} · open while printing`, await open(page))
    const gone = await missing(page); see(`${name} · missing`, gone)
    await page.emulateMedia({ media: 'screen' })
    await page.evaluate(() => dispatchEvent(new Event('afterprint'))); await page.waitForTimeout(200)
    see(`${name} · open afterwards`, await open(page))
    expect(`${name}: nothing missing`, gone.length === 0, name !== 'B, naive')
    expect(`${name}: folds open afterwards`, await open(page), name === "B, naive" ? ["open"] : before) // the naive script loses the group's open fold
  }

  if (engine === 'chromium') {
    console.log(' -- does page.pdf() send the events itself?')
    for (const [name, script] of [['no script', ''], ['B, names taken off', unnamed]]) {
      await blank(folds + script + `<script>window.seen = []; for (const t of ['beforeprint', 'afterprint']) addEventListener(t, () => seen.push(t))</script>`)
      const gone = await pdf(page, 'fold-paper-b.pdf')
      see(`${name} · events seen`, await page.evaluate(() => seen)); see(`${name} · missing from the pdf`, gone)
      see(`${name} · open afterwards`, await open(page))
    }
  }

  console.log(' -- 7. A in a layer, one fold kept closed by an unlayered rule')
  const layered = `<style>@layer app { @media print { details::details-content { content-visibility: visible; display: block } } }</style>`
  const keep = media('#answers::details-content { content-visibility: hidden }')
  for (const [label, attr] of [['the answers closed', ''], ['the answers opened by the reader', 'open']]) {
    for (const [name, rule] of [['without the exception (control)', ''], ['with it', keep]]) {
      await blank(`${layered}${rule}<details id="closed"><summary>Other</summary><p>Closedword.</p></details><details id="answers" ${attr}><summary>Answers</summary><p>Answerword.</p></details><p id="end">end</p>`)
      await page.emulateMedia({ media: 'print' }); await page.waitForTimeout(200)
      const got = await page.evaluate(() => ({ other: document.querySelector('#closed p').checkVisibility(), answers: document.querySelector('#answers p').checkVisibility(), answersBox: Math.round(document.querySelector('#answers').getBoundingClientRect().height) }))
      see(`${label}, ${name}`, got)
      expect(`${label}, ${name}: answers printed`, got.answers, !rule)
      expect(`${label}, ${name}: the other printed`, got.other, true)
      await page.emulateMedia({ media: 'screen' })
    }
  }

  console.log(' -- the bottom edge of a closed fold printed with the kit\'s stylesheet')
  await own('<details><summary>Bare text</summary>Barewords.</details><p>between</p><details><summary>A paragraph</summary><p>Words.</p></details>')
  await page.emulateMedia({ media: 'print' }); await page.waitForTimeout(200)
  const gap = await page.$$eval('details', (all) => all.map((d) => { const r = document.createRange(); r.selectNodeContents(d.lastChild.nodeType === 3 ? d.lastChild : d.lastChild.firstChild); return Math.round(d.getBoundingClientRect().bottom - r.getBoundingClientRect().bottom) }))
  see('from the last line to the box edge, px [bare text, paragraph]', gap)
  expect('the kit keeps room under bare text and under a paragraph', gap.map((px) => px > 8), [true, true])
  await page.emulateMedia({ media: 'screen' })

  console.log(' -- with the kit\'s stylesheet: no rule of the page\'s own, and the recipe\'s exception for a quiz')
  await own(folds)
  await page.emulateMedia({ media: 'print' }); await page.waitForTimeout(200)
  expect('the kit alone: nothing missing', await missing(page), [])
  await page.emulateMedia({ media: 'screen' })
  await own(`<style>${quiz}</style><details><summary>Other</summary><p>Closedword.</p></details><details class="answers"><summary>Answers</summary><p>Answerword.</p></details><details class="answers" open><summary>Answers opened</summary><p>Openedword.</p></details>`)
  await page.emulateMedia({ media: 'print' }); await page.waitForTimeout(200)
  expect('the exception: other, closed answers, opened answers', await page.$$eval('details p', (all) => all.map((p) => p.checkVisibility())), [true, false, true])
  await page.emulateMedia({ media: 'screen' })
})
