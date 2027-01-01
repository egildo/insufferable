// The focus ring between the sticky header and footer of a long dialog and drawer: is a field the keyboard reaches ever
// under one of them? ONLY=1280x800 runs one window. MEND=<css> lays a rule over the page, to try it.
import { probe } from './browser.mjs'
const fields = Array.from({ length: 14 }, (_, i) => `<label>Field ${i + 1} <input name="f${i}"></label>`).join('')
const body = (id, cls, title) => `<button type="button" commandfor="${id}" command="show-modal">open ${id}</button>
<dialog id="${id}" class="${cls}" aria-labelledby="${id}-t"><header><h2 id="${id}-t">${title}</h2><button type="button" class="plain" aria-label="Close" commandfor="${id}" command="close">x</button></header>
<form method="dialog">${fields}<footer><button type="button" class="plain" commandfor="${id}" command="close">Cancel</button><button value="save" class="solid">Save</button></footer></form></dialog>`
const long = 'What to do with the quinces that fell early'
const cases = [['d-short', '', 'Edit'], ['d-long', '', long], ['w-short', 'drawer', 'Filters'], ['w-long', 'drawer', 'Edit the recipe for Saturday']]

async function measure(page) {
  return page.evaluate(async () => {
    await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(done, 60))))
    const el = document.activeElement, d = el.closest('dialog')
    if (!d || !el.matches('input')) return null
    const r = el.getBoundingClientRect(), dr = d.getBoundingClientRect()
    const h = d.querySelector('header'), f = d.querySelector('footer')
    const top = getComputedStyle(h).position === 'sticky' ? h.getBoundingClientRect().bottom : dr.top
    const bottom = getComputedStyle(f).position === 'sticky' ? f.getBoundingClientRect().top : dr.bottom
    const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)
    return { name: el.name, covered: hit !== el, underHeader: Math.max(0, Math.round(top - (r.top - 4))), underFooter: Math.max(0, Math.round((r.bottom + 4) - bottom)),
      headerH: Math.round(h.getBoundingClientRect().height), footerH: Math.round(f.getBoundingClientRect().height), scroll: Math.round(d.scrollTop) }
  })
}
const only = process.env.ONLY?.split('x').map(Number)
for (const [w, h] of only ? [only] : [[1280, 800], [1280, 500], [390, 844], [320, 600], [320, 256]]) {
  await probe(`ring ${w}x${h}`, async ({ page, see, expect, blank }) => {
    for (const [id, cls, title] of cases) {
      await blank(body(id, cls, title))
      if (process.env.MEND) await page.addStyleTag({ content: process.env.MEND })
      await page.click(`[commandfor=${id}]`); await page.waitForTimeout(500)
      for (const key of ['Tab', 'Shift+Tab']) {
        const worst = { underHeader: 0, underFooter: 0 }
        let seen
        if (key === 'Shift+Tab') await page.focus('dialog footer button')
        else await page.focus('dialog header button')
        for (let i = 0; i < 16; i++) {
          await page.keyboard.press(key)
          const m = await measure(page)
          if (!m) continue
          for (const k of ['underHeader', 'underFooter']) if (m[k] > worst[k]) { worst[k] = m[k]; worst[k + 'At'] = m.name }
          seen = m
          if (m.covered) { worst.coveredCount = (worst.coveredCount ?? 0) + 1; worst.coveredAt ??= m.name }
        }
        see(`${id} ${key} header/footer height`, `${seen?.headerH}/${seen?.footerH}`)
        expect(`${id} ${key} ring hidden px`, worst, { underHeader: 0, underFooter: 0 })
      }
    }
  }, { viewport: { width: w, height: h } })
}
