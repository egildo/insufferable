// standard: could "read it as a letter, then print it" be a check a machine makes?
// A passage is a text node of the body, the frame's own additions left out. It is missing from the letter when it is not
// rendered with the stylesheet and the script off, and from the paper when Chromium's PDF does not hold its words.
// Needs pdftotext (poppler). Run: node specs/006-next-key/probes/element-standard-letter.mjs
import { execFileSync } from 'node:child_process'
import { probe } from './browser.mjs'

const passages = (page) => page.evaluate(() => {
  const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
  const out = []
  for (let node; (node = walk.nextNode());) {
    const text = node.data.replace(/\s+/g, ' ').trim()
    const host = node.parentElement
    // What dev/page.js adds, and what is no passage of a document: a select's options among them.
    if (text.length < 4 || host.closest('header.frame, ol.log, pre, script, style, select, datalist, template')) continue
    if (host.closest('summary')?.textContent === 'Markup') continue
    out.push({ text, shown: host.checkVisibility() })
  }
  return out
})
const squash = (s) => s.replace(/[\s-]+/g, '').toLowerCase()
const missingFromPaper = async (page, all) => {
  const paper = squash(execFileSync('pdftotext', ['-raw', '-', '-'], { input: await page.pdf({ format: 'A4' }), encoding: 'utf8' }))
  return all.filter((p) => !paper.includes(squash(p.text))).map((p) => p.text)
}
const NAMES = ['tabs', 'disclosure', 'table', 'menu', 'empty']
const brief = (list) => `${list.length}: ${list.slice(0, 6).map((s) => s.slice(0, 40)).join(' | ')}`

await probe('standard: the paper, stylesheet and script on', async ({ page, base, see, expect, blank }) => {
  await blank('<p>Said in the open.</p><details><summary>More words</summary><p>Folded away entirely.</p></details>')
  expect('made to break: a closed fold', await missingFromPaper(page, await passages(page)), ['Folded away entirely.'])
  await blank('<p>Said in the open.</p><details open><summary>More words</summary><p>Nothing folded here.</p></details>')
  expect('correct sample: nothing missing', await missingFromPaper(page, await passages(page)), [])
  for (const name of NAMES) {
    await page.goto(`${base}/dev/${name}.html`)
    await page.waitForLoadState('load')
    const all = await passages(page)
    see(`${name}: passages ${all.length}, missing from paper`, brief(await missingFromPaper(page, all)))
  }
}, { engines: ['chromium'] })

await probe('standard: the letter, stylesheet and script off', async ({ page, base, see }) => {
  await page.route('**/*.css', (route) => route.abort())
  for (const name of NAMES) {
    await page.goto(`${base}/dev/${name}.html`)
    const all = await passages(page)
    see(`${name}: passages ${all.length}, not rendered`, brief(all.filter((p) => !p.shown).map((p) => p.text)))
    see(`${name}: buttons on show with no script to answer them`, await page.$$eval('button', (b) => `${b.filter((x) => x.checkVisibility()).length}, of which ${b.filter((x) => x.checkVisibility() && !x.matches('[commandfor], [popovertarget], form button')).length} carry no native command and no form`))
  }
}, { engines: ['chromium'], javaScriptEnabled: false })
