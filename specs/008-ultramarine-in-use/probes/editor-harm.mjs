// The candidate cures on the other pages that read the same rules: each page before and after.
//   node specs/008-ultramarine-in-use/probes/editor-harm.mjs <folder>
// Also tries the orphan's word written beside its mark in the studio.
import { mkdirSync } from 'node:fs'
import { probe } from '../../006-next-key/probes/browser.mjs'

const [folder] = process.argv.slice(2)
mkdirSync(folder, { recursive: true })
const cures = {
  log: 'ol.log > li > small.status { align-self: start; margin-block-start: calc(0.5lh - var(--ins-size-dot) / 2); }',
  properties: 'fieldset.properties > div.property { row-gap: var(--ins-space-1); } label + fieldset.properties { margin-block-start: var(--ins-space-3); }',
  tree: 'insufferable-tree li[role=treeitem] > span > code { flex: 0 100 auto; min-inline-size: 0; overflow: hidden; text-overflow: ellipsis; } insufferable-tree li[role=treeitem] > span > span { min-inline-size: 6ch; }',
  shell: ':is(aside, main, section).pane > header > insufferable-tabs { flex: 1 1 0; min-inline-size: 0; }',
}

await probe('editor harm', async ({ page, base, see }) => {
  for (const [name, css] of Object.entries(cures)) for (const width of [1280, 390]) {
    await page.setViewportSize({ width, height: 900 })
    await page.goto(`${base}/dev/${name}.html`); await page.evaluate(() => document.fonts.ready); await page.waitForTimeout(300)
    const size = () => page.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.scrollHeight])
    const before = await size(); await page.screenshot({ path: `${folder}/${name}-${width}-before.png`, fullPage: true })
    await page.addStyleTag({ content: css }); await page.waitForTimeout(200)
    see(`${name} ${width}: page width, height before and after`, [before, await size()])
    await page.screenshot({ path: `${folder}/${name}-${width}-after.png`, fullPage: true })
  }
  await page.setViewportSize({ width: 1440, height: 920 })
  await page.goto(`${base}/dev/studio.html`); await page.waitForTimeout(600)
  await page.evaluate(() => { const s = document.getElementById('studio').shadowRoot.querySelector('#rules article small.status'); s.after(' Orphan'); s.textContent = ''; s.before(' ') })
  await page.screenshot({ path: `${folder}/orphan.png`, clip: { x: 1026, y: 140, width: 320, height: 240 } })
}, { engines: ['chromium'] })
