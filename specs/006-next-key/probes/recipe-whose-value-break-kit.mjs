// The kit row of recipes/whose-value.md with a longer name, and its sentence in a right-to-left page.
// An `expect` states what happens now. A line that begins `limit` is a break that still works, and the recipe warns of it.
import { readFileSync } from 'node:fs'
import { probe } from './browser.mjs'

const text = readFileSync(new URL('../recipes/whose-value.md', import.meta.url), 'utf8')
const blocks = (kind) => [...text.matchAll(new RegExp('```' + kind + '\\n([^]*?)```', 'g'))].map((m) => m[1])
const row = blocks('html')[2].match(/<div class="property"[^]*<\/div>/)[0], [rule] = blocks('css')
const page_ = (rows, dir = 'ltr') => `<style>${rule}</style><div dir="${dir}"><fieldset class="properties"><legend>This line</legend>${rows}</fieldset></div>`
const longName = row.replaceAll('font-weight', 'text-decoration-thickness').replaceAll('"weight', '"thick').replace('weight-source">', 'thick-source">')

await probe('6. a longer property name in the same fieldset', async ({ page, blank, see, expect }) => {
  for (const width of [280, 320, 480]) {
    await page.setViewportSize({ width, height: 900 })
    const measure = () => page.evaluate(() => ({ value: Math.round(document.querySelector('#weight').getBoundingClientRect().width), over: document.documentElement.scrollWidth - innerWidth }))
    await blank(page_(row)); const alone = await measure()
    await blank(page_(row + longName)); const beside = await measure()
    await blank(page_((row + longName).replace(/<small[^]*?<\/small>/g, ''))); see(`${width}: control, the same two rows without any sentence`, await measure())
    see(`${width}: weight's value width and overflow, alone and beside the long name`, [alone, beside])
    expect(`${width < 480 ? 'limit, ' : ''}${width}: nothing overflows, the value keeps 44px`, [beside.over <= 0, beside.value >= 44], [true, width === 480])
  }
})

await probe('7. right to left: the source selector in the sentence', async ({ page, blank, see, expect }) => {
  // Where the dot of ".name" is painted, against its n.
  const dotFirst = () => page.evaluate(() => {
    const t = document.querySelector('small code').firstChild
    const x = (i) => { const r = document.createRange(); r.setStart(t, i); r.setEnd(t, i + 1); return r.getBoundingClientRect().x }
    return x(0) < x(1)
  })
  await blank(page_(row)); expect('control, ltr: the dot is left of the n', await dotFirst(), true)
  await blank(page_(row, 'rtl')); expect('rtl: ".name" still reads .name', await dotFirst(), true)
})
