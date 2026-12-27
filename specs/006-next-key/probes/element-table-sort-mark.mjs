// Can a column be sorted without saying anything about order? node specs/006-next-key/probes/element-table-sort-mark.mjs
// Shipped kit against a page that does what the Authoring Practices' example does (aria-sort on the sorted heading only),
// and against a copy in which the sort button's command="--sort" is what makes a column sortable.
import { probe } from './browser.mjs'
import { css, load } from './element-table-sort-lib.mjs'

const table = (heads) => `<insufferable-table><table aria-label="Store"><thead><tr>${heads}</tr></thead><tbody><tr><td>Vranja</td><td>9</td></tr><tr><td>Champion</td><td>12</td></tr></tbody></table></insufferable-table>`
const none = (name) => `<th scope="col" aria-sort="none"><button type="button">${name}</button></th>`
const apg = table(`<th scope="col" aria-sort="ascending"><button type="button">Variety</button></th><th scope="col"><button type="button">Kilograms</button></th>`)

const state = (page) => page.$$eval('thead th', (all) => all.map((th) => {
  const b = th.querySelector('button')
  const s = getComputedStyle(b)
  return { sort: th.getAttribute('aria-sort'), command: b.getAttribute('command'), border: s.borderTopWidth, mark: getComputedStyle(b, '::after').content !== 'none' }
}))
const rows = (page) => page.$$eval('tbody td:first-child', (all) => all.map((td) => td.textContent).join(' '))
// An app that owns the order: it cancels --sort, writes the pressed heading and removes the attribute from the others, as the example does.
const app = () => {
  window.heard = 0
  addEventListener('command', (e) => {
    if (e.command !== '--sort') return
    e.preventDefault(); heard++
    for (const th of document.querySelectorAll('thead th')) th.removeAttribute('aria-sort')
    e.source.closest('th').setAttribute('aria-sort', 'ascending')
  }, true)
}

await probe('1: the example\'s way on the shipped kit', async ({ page, blank, see, expect }) => {
  await blank(table(none('Variety') + none('Kilograms')))
  await load(page)
  await page.evaluate(app)
  const [before] = await state(page)
  await page.click('th:nth-child(2) button')
  const after = await state(page)
  see('before', before); see('after, the heading no longer sorted', after[0])
  expect('the other heading keeps its command', after[0].command, '--sort')
  expect('the other heading loses the mark', [before.mark, after[0].mark], [true, false])
  expect('and takes the outlined button\'s border', [before.border, after[0].border !== '0px'], ['0px', true])
  await page.click('th:nth-child(1) button')
  expect('the next press still reaches the app', await page.evaluate(() => [heard, document.querySelector('th').getAttribute('aria-sort')]), [2, 'ascending'])

  // The same page without the app's listener after the removal: the element is asked to sort a heading it no longer knows.
  await blank(table(none('Variety') + none('Kilograms')))
  await load(page)
  await page.evaluate(() => document.querySelector('th').removeAttribute('aria-sort'))
  await page.click('th:nth-child(1) button')
  expect('removed and not cancelled: nothing happens', [await rows(page), (await state(page))[0].sort], ['Vranja Champion', null])
})

await probe('2: markup written the example\'s way', async ({ page, blank, see, expect }) => {
  await blank(apg)
  await load(page)
  const got = await state(page)
  see('the unsorted heading', got[1])
  expect('it is never wired', got[1].command, null)
  await page.click('th:nth-child(2) button')
  expect('the press does nothing', await rows(page), 'Vranja Champion')
})

// The copy: the column sorts because its button says command="--sort"; aria-sort stands only on the sorted one.
const HEAD = 'thead th:has(> button[command="--sort"])'
const js = [
  [`this.querySelectorAll('thead th[aria-sort]')`, `this.querySelectorAll('${HEAD}')`],
  [`source.closest('th[aria-sort]')`, `source.closest('th')`],
  [`if (!header || !this.contains(header))`, `if (!header || !this.#headers.includes(header))`],
  [`set(other, 'aria-sort', other === header ? order : 'none');`, `other === header ? set(other, 'aria-sort', order) : other.removeAttribute('aria-sort');`],
]
// :where() keeps the selector at today's weight; without it the new selector outweighs the ascending and descending marks.
const sheet = [
  ['th[aria-sort] > button', 'th:where(:has(> button[command="--sort"])) > button'],
  ['th.numeric[aria-sort] > button', 'th.numeric:where(:has(> button[command="--sort"])) > button'],
  ['insufferable-menu, th[aria-sort],', 'insufferable-menu, th:has(> button[command="--sort"]),'],
]
const own = (name, attrs = '', th = '') => `<th scope="col" ${th}><button type="button" ${attrs}>${name}</button></th>`

await probe('3: the copy', async ({ page, blank, see, expect }) => {
  const open = async (heads) => {
    await blank(`<style>${css(sheet)}</style>${table(heads)}`, { css: false })
    await load(page, js)
  }
  const glyphs = () => page.$$eval('thead th > button', (all) => all.map((b) => getComputedStyle(b, '::after').content.codePointAt(1).toString(16)))
  await open(own('Variety', 'command="--sort"', 'aria-sort="ascending"') + own('Kilograms', 'command="--sort"'))
  let got = await state(page)
  expect('unsorted: quiet, marked, silent about order', [got[1].border, got[1].mark, got[1].sort], ['0px', true, null])
  await page.click('th:nth-child(2) button')
  got = await state(page)
  expect('one heading carries aria-sort', got.map((h) => h.sort), [null, 'ascending'])
  expect('the rows', await rows(page), 'Vranja Champion')
  expect('the glyphs: two chevrons, then the arrow up', await glyphs(), ['eb1d', 'ea25'])
  expect('the other stays a sort heading', [got[0].border, got[0].mark], ['0px', true])
  await page.evaluate(app)
  await page.click('th:nth-child(1) button')
  got = await state(page)
  expect('an app that removes the attribute costs nothing', [got[1].border, got[1].mark, got[1].sort], ['0px', true, null])

  // Markup already written with none, not rewritten: the button has no command of its own.
  await open(none('Variety') + none('Kilograms'))
  got = await state(page)
  see('old markup on the copy', got[0])
  expect('old markup: dead and outlined', [got[0].command, got[0].mark, got[0].border !== '0px'], [null, false, true])

  // A heading button with a command of the app's own, which today sits in a sort heading and keeps the sort look.
  await open(`<th scope="col" aria-sort="none"><button type="button" command="--by-weight" commandfor="x">Variety</button></th>`)
  expect('an app\'s own command is no longer a sort heading', (await state(page))[0].mark, false)
})

// Option U: both. A heading sorts if it has aria-sort, as today, or a button that says --sort. Old markup needs no change.
const BOTH = 'thead th[aria-sort], thead th:has(> button[command="--sort"])'
const bothJs = [
  [`this.querySelectorAll('thead th[aria-sort]')`, `this.querySelectorAll('${BOTH}')`],
  [`source.closest('th[aria-sort]')`, `source.closest('th')`],
  [`if (!header || !this.contains(header))`, `if (!header || !this.#headers.includes(header))`],
]
const U = 'th:is([aria-sort], :where(:has(> button[command="--sort"])))'
const bothCss = [
  ['th[aria-sort] > button', `${U} > button`],
  ['th.numeric[aria-sort] > button', 'th.numeric:is([aria-sort], :where(:has(> button[command="--sort"]))) > button'],
  ['insufferable-menu, th[aria-sort],', `insufferable-menu, ${U},`],
]

await probe('4: both', async ({ page, blank, expect }) => {
  const open = async (heads) => {
    await blank(`<style>${css(bothCss)}</style>${table(heads)}`, { css: false })
    await load(page, bothJs)
  }
  const glyphs = () => page.$$eval('thead th > button', (all) => all.map((b) => getComputedStyle(b, '::after').content.codePointAt(1)?.toString(16)))
  await open(none('Variety') + none('Kilograms'))
  await page.evaluate(app)
  await page.click('th:nth-child(2) button')
  let got = await state(page)
  expect('old markup, an app that removes: both stay sort headings', got.map((h) => [h.sort, h.border, h.mark]), [[null, '0px', true], ['ascending', '0px', true]])
  expect('glyphs', await glyphs(), ['eb1d', 'ea25'])
  await page.click('th:nth-child(1) button')
  expect('and the next press reaches the app', await page.evaluate(() => heard), 2)

  await open(none('Variety') + none('Kilograms'))
  await page.click('th:nth-child(1) button'); await page.click('th:nth-child(1) button')
  got = await state(page)
  expect('old markup, the element\'s own default: as today', got.map((h) => h.sort), ['descending', 'none'])
  expect('glyphs', await glyphs(), ['ea16', 'eb1d'])

  await open(own('Variety', 'command="--sort"', 'aria-sort="ascending"') + own('Kilograms', 'command="--sort"'))
  await page.click('th:nth-child(2) button')
  got = await state(page)
  expect('the example\'s markup with the command written: sorts', [await rows(page), got[1].sort, got[1].border], ['Vranja Champion', 'ascending', '0px'])

  await open(own('Variety', '', 'aria-sort="ascending"') + own('Kilograms'))
  expect('the example\'s markup without the command: still dead', (await state(page))[1].command, null)
})
