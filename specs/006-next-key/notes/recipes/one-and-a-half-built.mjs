// The page built from the recipe one-and-a-half alone.
import { probe } from '../../probes/browser.mjs'

const at = '/specs/006-next-key/notes/recipes/one-and-a-half-built.html'
const state = (page, name) => page.$eval(`[name=${name}]`, (f) => ({ value: f.value, ok: f.validity.valid, says: f.validationMessage }))
const type = async (page, name, text) => { const f = page.locator(`[name=${name}]`); await f.fill(''); await f.pressSequentially(text); return state(page, name) }

for (const locale of process.env.ONLY ? [] : ['en-US', 'it-IT']) {
  await probe(`built ${locale}`, async ({ page, base, see, expect, ax }) => {
    let sent
    await page.route('**/batches**', (route) => { sent = route.request().method() + ' ' + new URL(route.request().url()).search; return route.fulfill({ contentType: 'text/html', body: '<p>added</p>' }) })
    await page.goto(base + at)
    see('tree', await ax('form'))
    expect('slider figure on load', await page.textContent('output'), '1200')
    for (const t of ['1,5', '1.5', '1.234', '1.234,5', '2.000', '2000', '25', '20', '20,00', '20,01', '20.001', '0', '0,09', '0,1', '0.001', '-1', '.5', ',5', '1,', ' 1,5', '1,5 ', '1,5 kg', '007', 'abc', '']) see(`kg ${JSON.stringify(t)}`, await type(page, 'kg', t))
    expect('kg 1,5 kept and valid', await type(page, 'kg', '1,5'), { value: '1,5', ok: true, says: '' })
    expect('kg 2.000 refused', (await type(page, 'kg', '2.000')).ok, false)
    for (const t of ['10', '1,5', '1.5', '2.000', '1.234,5', '1000', '2000', '0', '2.5']) see(`jars ${t}`, await type(page, 'jars', t))
    for (const t of ['2.000', '1,5', '1200 ']) see(`from ${JSON.stringify(t)}`, await type(page, 'from', t))
    // From above To
    await type(page, 'from', '2000'); await type(page, 'to', '1000'); await type(page, 'kg', '1,5'); await type(page, 'jars', '10')
    expect('form accepts From 2000, To 1000', await page.$eval('form', (f) => f.checkValidity()), true)
    await page.locator('[name=cut]').focus(); await page.keyboard.press('ArrowRight')
    expect('figure follows the slider', await page.textContent('output'), '1210')
    // Clear
    await type(page, 'kg', '25')
    await page.getByRole('button', { name: 'Clear' }).click()
    await page.waitForTimeout(100)
    expect('after Clear', await state(page, 'kg'), { value: '', ok: false, says: await page.$eval('[name=kg]', (f) => f.validationMessage) })
    expect('no bound left after Clear', await page.$eval('[name=kg]', (f) => f.validity.customError), false)
    expect('slider figure after Clear', await page.textContent('output'), '1200')
    // Enter and empty optional fields
    await type(page, 'jars', '10'); await type(page, 'kg', '1,5'); await page.keyboard.press('Enter'); await page.waitForURL('**/batches**')
    see('sent with From and To empty', sent)
    // leave with a bad value, come back
    await page.goto(base + at)
    await type(page, 'kg', '25'); await page.locator('[name=cut]').fill('500')
    await page.getByRole('link', { name: 'The method' }).click(); await page.waitForURL('**?method')
    await page.goBack(); await page.waitForTimeout(300)
    see('after Back', { kg: await state(page, 'kg'), cut: await page.$eval('[name=cut]', (f) => f.value), output: await page.textContent('output') })
  }, { locale })
}

await probe('built, no script', async ({ page, base, see, expect }) => {
  let sent
  await page.route('**/batches**', (route) => { sent = new URL(route.request().url()).search; return route.fulfill({ contentType: 'text/html', body: '<p>added</p>' }) })
  await page.goto(base + at)
  expect('slider figure', await page.textContent('output'), '')
  await type(page, 'kg', '25'); await type(page, 'jars', '1')
  await page.getByRole('button', { name: 'Add' }).click(); await page.waitForURL('**/batches**')
  see('25 kg sent', sent)
}, { javaScriptEnabled: false })

// What the server receives from the count, and what a browser brings back.
await probe('built, sent and restored', async ({ page, base, see, expect }) => {
  let sent
  await page.route('**/batches**', (route) => { sent = new URL(route.request().url()).search; return route.fulfill({ contentType: 'text/html', body: '<p>added</p>' }) })
  await page.goto(base + at)
  await type(page, 'kg', '1,5'); await type(page, 'jars', '2.000')
  await page.getByRole('button', { name: 'Add' }).click(); await page.waitForURL('**/batches**')
  expect('2.000 jars, as sent', new URLSearchParams(sent).get('jars'), '2.000')
  // autocomplete="off" against a field without it
  for (const off of [true, false]) {
    if (!off) await page.route('**/one-and-a-half-built.html', async (route) => route.fulfill({ contentType: 'text/html', body: (await (await route.fetch()).text()).replace(' autocomplete="off"', '') }))
    await page.goto(base + at)
    await type(page, 'kg', '25'); await type(page, 'jars', '3'); await type(page, 'from', '900')
    await page.getByRole('link', { name: 'The method' }).click(); await page.waitForURL('**?method')
    await page.goBack(); await page.waitForTimeout(300)
    see(`after Back, kg autocomplete ${off ? 'off' : 'left out of the markup'}`, await page.$eval('form', (f) => [f.elements.kg.value, f.elements.jars.value, f.elements.from.value]))
  }
})
