// Status: how often the word of a mark is met, in the document's spelling and three others.
// OUT names a folder for the PDF; nothing is written in the repository.
import { mkdtempSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { probe } from './browser.mjs'

const out = process.env.OUT ?? mkdtempSync(join(tmpdir(), 'element-status-'))
const spellings = {
  'filled mark and word': '<small class="status ok">Synced</small> Synced',
  'empty mark and word': '<small class="status ok"></small> Synced',
  'hidden filled mark and word': '<small class="status ok" aria-hidden="true">Synced</small> Synced',
  'mark alone': '<small class="status ok">Synced</small>',
}
const count = (s) => (s.match(/Synced/g) ?? []).length
// Times the word is met: with the stylesheet, and without it.
const want = { 'filled mark and word': [2, 2], 'empty mark and word': [1, 1], 'hidden filled mark and word': [2, 2], 'mark alone': [1, 1] }
const inTree = { 'filled mark and word': 2, 'empty mark and word': 1, 'hidden filled mark and word': 1, 'mark alone': 1 }

for (const css of [true, false]) await probe(`the word, stylesheet ${css ? 'on' : 'removed'}`, async ({ page, engine, blank, see, expect, ax }) => {
  for (const [name, html] of Object.entries(spellings)) {
    const n = want[name][css ? 0 : 1]
    await blank(`<p>${html}</p>`, { css })
    const met = await page.evaluate(() => {
      const p = document.querySelector('p')
      getSelection().selectAllChildren(p)
      return { innerText: p.innerText, selected: getSelection().toString() }
    })
    see(name, met)
    expect(`${name}, innerText`, count(met.innerText), n)
    expect(`${name}, selection`, count(met.selected), n)
    const snapshot = await ax('p')
    see(`${name}, ax`, snapshot)
    expect(`${name}, ax (Playwright's computation)`, count(snapshot), inTree[name])
    if (engine !== 'chromium') continue
    const cdp = await page.context().newCDPSession(page)
    const { nodes } = await cdp.send('Accessibility.getFullAXTree')
    const texts = nodes.filter((x) => !x.ignored && x.role?.value === 'StaticText').map((x) => x.name?.value)
    see(`${name}, browser's tree`, texts)
    expect(`${name}, browser's tree`, count(texts.join(' ')), inTree[name])
    const file = join(out, 'word.pdf')
    await page.pdf({ path: file, format: 'A4' })
    const printed = execFileSync('pdftotext', ['-layout', file, '-']).toString().trim()
    see(`${name}, PDF text`, printed)
    // The clipped word inside a mark does not reach the PDF; without the stylesheet it does.
    expect(`${name}, times in PDF text`, count(printed), css ? (name === 'mark alone' ? 0 : 1) : n)
  }
})

await probe('empty and filled: size and place', async ({ page, blank, see, expect }) => {
  const at = async (inner) => {
    await blank(`<p>before <small class="status ok">${inner}</small> Synced</p><ol class="log"><li><time>10:38</time> <small class="status ok">${inner}</small> <span>Printed</span></li></ol>`)
    await page.evaluate(() => document.fonts.ready)
    return page.evaluate(() => [...document.querySelectorAll('p, p small, li, li small, li span')].map((e) => { const r = e.getBoundingClientRect(); return [r.x, r.y, r.width, r.height].map((v) => +v.toFixed(2)).join(' ') }))
  }
  const [filled, empty, big] = [await at('Synced'), await at(''), await at('</small><small class="status ok" style="inline-size:20px">')]
  see('p, mark, row, mark, words (filled)', filled)
  expect('empty equals filled', empty, filled)
  expect('control: a different mark is seen as different', JSON.stringify(big) === JSON.stringify(filled), false)
})
