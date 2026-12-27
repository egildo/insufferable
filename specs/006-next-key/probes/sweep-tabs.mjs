// The tabs plan makes the element watch `hidden`. If it goes on writing `panel.hidden = …` at every pass, a panel inside the strip wakes it for ever, and the page freezes.
// Each case takes dist's own tabs.js, today's or a built one, adds the watch if it is not there, and spells the write one way or the other. Counting stops at 500.
import { readFileSync } from 'node:fs'
import { probe } from './browser.mjs'

const kit = readFileSync(new URL('../../../dist/components/tabs.js', import.meta.url), 'utf8')
const watch = kit.replace(/attributeFilter: \[(?![^\]]*'hidden')/, "attributeFilter: ['hidden', ")
const write = /panel\.(?:hidden = index !== selected|toggleAttribute\('hidden', index !== selected\));/
if (!write.test(watch) || !/attributeFilter: \[[^\]]*'hidden'/.test(watch)) throw new Error('tabs.js has changed: this probe no longer finds its place')

await probe('a panel inside the strip', async ({ page, blank, expect }) => {
  let body
  await page.route('**/dist/components/tabs.js*', (route) => route.fulfill({ contentType: 'text/javascript', body }))
  const panels = '<div id="a">A</div><div id="b">B</div>'
  let n = 0
  for (const [name, line, inside, settles] of [
    ['`hidden =`, the panels after the strip', 'panel.hidden = index !== selected', false, true],
    ['`hidden =`, the panels inside it', 'panel.hidden = index !== selected', true, false],
    ['`toggleAttribute`, the panels inside it', "panel.toggleAttribute('hidden', index !== selected)", true, true],
  ]) {
    body = watch.replace(write, `if (++window.writes > 500) throw new Error('for ever'); ${line};`)
    await blank(`<script>window.writes = 0</script><insufferable-tabs aria-label="Views"><button type="button" aria-controls="a" aria-selected="true">A</button><button type="button" aria-controls="b">B</button>${inside ? panels : ''}</insufferable-tabs>${inside ? '' : panels}<script type="module" src="/dist/components/tabs.js?${++n}"></script>`)
    await page.waitForFunction(() => window.writes > 0)
    await page.waitForTimeout(300)
    expect(`${name}: it settles`, await page.evaluate(() => window.writes < 50), settles)
  }
})
