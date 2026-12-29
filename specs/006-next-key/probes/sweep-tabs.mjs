// The tabs plan makes the element watch `hidden`. If it goes on writing `panel.hidden = …` at every pass, a panel inside the strip wakes it for ever, and the page freezes.
// Each case takes dist's own tabs.js, today's or a built one, adds the watch if it is not there, and spells the write one way or the other. Counting stops at 500.
import { readFileSync } from 'node:fs'
import { probe } from './browser.mjs'

const kit = readFileSync(new URL('../../../dist/components/tabs.js', import.meta.url), 'utf8')
const watch = kit.replace(/attributeFilter: \[(?![^\]]*'hidden')/, "attributeFilter: ['hidden', ")
const write = /(?:if \(panel\.hidden !== !front\)\s*)?panel\.(?:hidden = (?:index !== selected|!front)|toggleAttribute\('hidden', index !== selected\));/
const asBuilt = kit.match(write)?.[0].replace(/;$/, '')
if (!write.test(watch) || !/attributeFilter: \[[^\]]*'hidden'/.test(watch)) throw new Error('tabs.js has changed: this probe no longer finds its place')

await probe('a panel inside the strip', async ({ page, blank, expect }) => {
  let body
  await page.route('**/dist/components/tabs.js*', (route) => route.fulfill({ contentType: 'text/javascript', body }))
  const panels = '<div id="a">A</div><div id="b">B</div>'
  const strip = (inside, second = 'b') => `<insufferable-tabs aria-label="Views"><button type="button" aria-controls="a" aria-selected="true">A</button><button type="button" aria-controls="${second}">B</button>${inside ? panels : ''}</insufferable-tabs>${inside ? '' : panels}`
  let n = 0
  for (const [name, line, inside, settles, second] of [
    ['`hidden =`, the panels after the strip', 'panel.hidden = index !== selected', false, true],
    ['`hidden =`, the panels inside it', 'panel.hidden = index !== selected', true, false],
    ['`toggleAttribute`, the panels inside it', "panel.toggleAttribute('hidden', index !== selected)", true, true],
    ['`toggleAttribute`, two tabs with one panel inside', "panel.toggleAttribute('hidden', index !== selected)", true, false, 'a'],
    ['as built, the panels inside it', asBuilt, true, true],
    ['as built, two tabs with one panel inside', asBuilt, true, true, 'a'],
  ]) {
    body = watch.replace(write, `if (++window.writes > 500) throw new Error('for ever'); ${line};`)
    await blank(`<script>window.writes = 0</script>${strip(inside, second)}<script type="module" src="/dist/components/tabs.js?${++n}"></script>`)
    await page.waitForFunction(() => window.writes > 0)
    await page.waitForTimeout(300)
    expect(`${name}: it settles`, await page.evaluate(() => window.writes < 50), settles)
    if (line === asBuilt && second) {
      const seen = () => page.evaluate(() => { const a = document.getElementById('a'); return [a.hidden, document.getElementById(a.getAttribute('aria-labelledby'))?.textContent] })
      expect(`${name}: it shows for the first, and has its name`, await seen(), [false, 'A'])
      await page.getByRole('tab', { name: 'B' }).click()
      expect(`${name}: and for the second`, await seen(), [false, 'B'])
    }
  }
})
