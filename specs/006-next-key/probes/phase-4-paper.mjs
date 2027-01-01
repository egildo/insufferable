// What a sheet of paper says of a state, printed as a browser prints by default, with no grounds. Chromium only, by
// `page.pdf`; needs pdftoppm. Each pair is one control in two states: the darkest ink of its words must be readable, and
// the two must not print alike. OUT=<folder> keeps the picture.
import { execFileSync } from 'node:child_process'
import { mkdtempSync, readFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { probe } from './browser.mjs'
const out = process.env.OUT ?? mkdtempSync(join(tmpdir(), 'paper-'))
const script = (name) => `<script type="module" src="/dist/components/${name}.js"></script>`
const pairs = {
  'segment': ['<fieldset class="segmented"><legend>View</legend><label data-on><input type="radio" name="v" checked> List</label><label data-off><input type="radio" name="v"> Grid</label></fieldset>', true],
  'solid button': ['<p><button type="button" class="solid" data-on>Save</button> <button type="button" data-off>Save</button></p>', true],
  'toggle': ['<p><button type="button" aria-pressed="true" data-on>Bold</button> <button type="button" aria-pressed="false" data-off>Bold</button></p>', true],
  'page': ['<ul class="pagination"><li><a href="?1" aria-current="page" data-on>1</a></li><li><a href="?2" data-off>1</a></li></ul>', true],
  'switch': ['<p><input type="checkbox" role="switch" checked aria-label="a" data-on> <input type="checkbox" role="switch" aria-label="b" data-off></p>', false],
  'checkbox': ['<p><input type="checkbox" checked aria-label="a" data-on> <input type="checkbox" aria-label="b" data-off></p>', false],
  'radio': ['<p><input type="radio" name="r" checked aria-label="a" data-on> <input type="radio" name="r" aria-label="b" data-off></p>', false],
  'meter': ['<p><meter value="0.7" aria-label="a" data-on></meter> <meter value="0" aria-label="b" data-off></meter></p>', false],
  'progress': ['<p><progress value="0.7" aria-label="a" data-on></progress> <progress value="0" aria-label="b" data-off></progress></p>', false],
  'slider': ['<p><input type="range" value="80" aria-label="a" data-on></p><p><input type="range" value="80" aria-label="b" style="visibility:hidden" data-off></p>', false],
  'day': ['<insufferable-calendar value="2026-11-12" previous="Previous month" next="Next month"></insufferable-calendar>', true, '[aria-selected=true] > button', 'td:not([aria-selected=true]) > button'],
  'tree row, focused': ['<insufferable-tree aria-label="S"><ul><li aria-selected="true" id="focus"><span><span>Row</span></span></li><li><span><span>Row</span></span></li></ul></insufferable-tree>', true, '#focus > span', '#focus + li > span'],
  'list option, focused': ['<select size="3" id="focus" aria-label="l"><option selected>Alba</option><option>Alba</option></select>', true, 'option:first-child', 'option:last-child'],
}
await probe('paper with no grounds', async ({ page, blank, see, expect }) => {
  await page.setViewportSize({ width: 500, height: 700 })
  const lin = (v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4 }
  for (const [name, [html, words, on = '[data-on]', off = '[data-off]']] of Object.entries(pairs)) {
    await blank(`${script('icon')}${script('tree')}${script('calendar')}<main>${html}</main>`); await page.waitForTimeout(200)
    if (html.includes('id="focus"')) await page.focus('#focus')
    await page.emulateMedia({ media: 'print' }); await page.waitForTimeout(100)
    const boxes = await page.evaluate((ats) => ats.map((at) => { const r = document.querySelector(at).getBoundingClientRect(); return [r.x, r.y, r.width, r.height].map(Math.round) }), [on, off])
    const file = join(out, name.replace(/\W+/g, '-'))
    await page.pdf({ path: `${file}.pdf`, width: '500px', height: '700px', printBackground: false })
    await page.emulateMedia({ media: 'screen' })
    execFileSync('pdftoppm', ['-r', '96', '-gray', '-singlefile', `${file}.pdf`, file])
    if (process.env.OUT) execFileSync('pdftoppm', ['-r', '192', '-png', '-singlefile', `${file}.pdf`, file])
    const pgm = readFileSync(`${file}.pgm`), head = pgm.subarray(0, 40).toString('latin1').match(/^P5\s+(\d+)\s+(\d+)\s+255\s/), W = +head[1], start = head[0].length
    const read = ([x, y, w, h]) => { const all = []; for (let j = y + 1; j < y + h - 1; j++) for (let i = x; i < x + w; i++) all.push(pgm[start + j * W + i]); return all }
    const [first, second] = boxes.map(read), mean = (all) => all.reduce((sum, v) => sum + v, 0) / all.length
    // The ink against what is behind it: the darkest and the lightest of the inside, whichever is the word.
    const ratio = (all) => (lin(Math.max(...all)) + 0.05) / (lin(Math.min(...all)) + 0.05)
    see(name, { on: { mean: Math.round(mean(first)), ratio: Math.round(ratio(first) * 10) / 10 }, off: { mean: Math.round(mean(second)), ratio: Math.round(ratio(second) * 10) / 10 } })
    if (words) expect(`${name}: its words can be read`, ratio(first) >= 4.5, true)
    expect(`${name}: the two states print apart`, Math.abs(mean(first) - mean(second)) > 4, true)
  }
}, { engines: ['chromium'] })
