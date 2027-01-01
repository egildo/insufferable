// The page's blocks as printed, with nothing of the kit on the page; then what a number field sends, for the table of "The mistake".
import { printed, probe } from './lib.mjs'
const { html: [html, script], wrong: [mistake], js: [js] } = printed('decimal-numbers')
const read = new Function(`${js}; return read`)()
const sent = (page) => page.evaluate(() => { const f = document.querySelector('form'); return f.checkValidity() ? Object.fromEntries(new FormData(f)) : 'refused' })

await probe('decimal numbers', async ({ page, blank, expect }) => {
  const type = async (kg, jars = '10') => { await page.fill('#kg', ''); await page.focus('#kg'); await page.keyboard.type(kg); await page.fill('[name=jars]', jars); return sent(page) }
  await blank(html, { css: false })
  expect('1,5 is sent as typed', (await type('1,5')).kg, '1,5')
  for (const bad of ['1.234', '.5', '1 5', '1.5 kg', '']) expect(`"${bad}" is refused`, await type(bad), 'refused')
  expect('without the script 25 is sent', (await type('25')).kg, '25')
  expect('the field is named with its unit, and described', await page.locator('#kg').evaluate((e) => [e.labels[0].textContent, document.getElementById(e.getAttribute('aria-describedby')).textContent.slice(0, 16)]), ['Fruit, kg', 'From 0.1 to 20, '])
  await blank(html + script, { css: false })
  expect('with it 25 is refused', await type('25'), 'refused')
  expect('and says why', await page.locator('#kg').evaluate((e) => e.validationMessage), 'At most 20 kg.')
  expect('0,05 is refused', await type('0,05'), 'refused')
  expect('20 and 0.1 are not', [(await type('20')).kg, (await type('0.1')).kg], ['20', '0.1'])
  await type('25'); await page.evaluate(() => document.querySelector('form').reset()); await page.waitForTimeout(30)
  expect('a reset clears the verdict', await page.locator('#kg').evaluate((e) => e.validity.customError), false)
})
if (read('1,5') !== 1.5 || read('20') !== 20 || !Number.isNaN(read('1.234')) || !Number.isNaN(read('1.5 kg'))) { process.exitCode = 1; console.log('  FAILS the server\'s reading') } else console.log('\n  holds the server\'s reading')

const table = { chromium: { en: ['15', '1.2345', '2'], it: ['15', '1.2345', '2'] }, webkit: { en: ['15', '1.2345', '2'], it: ['1.5', '1.2345', '2'] }, firefox: { en: ['refused', 'refused', '2'], it: ['1.5', 'refused', '2'] } }
for (const [lang, locale] of [['en', 'en-GB'], ['it', 'it-IT']]) await probe(`the mistake, ${lang}`, async ({ page, blank, expect, engine }) => {
  const got = []
  for (const typed of ['1,5', '1.234,5', '2.000']) {
    await blank(`<form>${mistake}</form>`, { css: false })
    await page.evaluate((l) => { document.documentElement.lang = l }, lang)
    await page.focus('[name=kg]'); await page.keyboard.type(typed)
    got.push(await page.evaluate(() => { const i = document.querySelector('[name=kg]'); return i.validity.badInput ? 'refused' : String(Number(i.value)) }))
  }
  expect('1,5  1.234,5  2.000', got, table[engine][lang])
}, { locale })
