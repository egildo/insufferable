// Follows tried-news-1.mjs. Under the planned status rule the content box of a filled mark is 0 by 0: what becomes of the word inside it?
// And two candidate repairs, as overrides on today's sheet. Run: node specs/006-next-key/probes/tried-news-2.mjs
import { probe } from './browser.mjs'

const half = 'calc(var(--ins-status-inline-size, var(--ins-size-dot)) / 2)'
const sheets = {
  today: '',
  planned: `small.status:not(.off) { border-width: ${half} }`,
  'half less half a pixel': `small.status:not(.off) { border-width: calc(${half} - .5px) }`,
  'planned, overflow clip with a margin': `small.status:not(.off) { border-width: ${half}; overflow: visible; clip-path: inset(0) } small.status.warn:not(.off) { clip-path: polygon(50% 0, 100% 100%, 0 100%) }`,
  'an outline drawn inwards': `small.status:not(.off) { outline: ${half} solid; outline-offset: calc(-1 * ${half}) }`,
}
const html = `<p id="p">File <small class="status ok">Synced</small> end</p><button id="b">Print log <small class="status new">new</small></button>`

await probe('status: the word inside a mark that stands alone', async ({ page, blank, see, expect, ax, engine }) => {
  const got = {}
  for (const [name, css] of Object.entries(sheets)) {
    await blank(`<style>@layer ins.components { ${css} }</style>${html}`)
    got[name] = {
      innerText: await page.$eval('#p', (e) => e.innerText),
      copied: await page.evaluate(() => { getSelection().selectAllChildren(document.getElementById('p')); return String(getSelection()) }),
      tree: await ax('#p'),
      button: await ax('#b'),
    }
    if (engine === 'chromium') {
      const cdp = await page.context().newCDPSession(page); await cdp.send('Accessibility.enable')
      const { nodes } = await cdp.send('Accessibility.getFullAXTree')
      got[name].own = nodes.filter((n) => !n.ignored && ['StaticText', 'button'].includes(n.role?.value)).map((n) => n.name?.value).join('|')
    }
    see(name, got[name])
  }
  expect('planned: the word is still in innerText and in what is copied', [got.planned.innerText, got.planned.copied], [got.today.innerText, got.today.copied])
}, {})
