// The specimen recipes/which-of-these.html by keyboard and pointer, and the cases that must come out the other way.
import { readFileSync } from 'node:fs'
import { probe } from './browser.mjs'

const data = (page) => page.evaluate(() => new URLSearchParams(new FormData(document.forms[0])).toString())
const at = (page) => page.evaluate(() => { const e = document.activeElement; return `${e.name || e.id || e.localName}${e.type === 'radio' || e.type === 'checkbox' ? '=' + e.value : ''}` })
const specimen = '/specs/006-next-key/recipes/which-of-these.html'
const state = (page) => page.evaluate(() => [document.forms[0].variety.value, document.getElementById('gone').textContent])
const settle = (page) => page.waitForTimeout(1200) // lets type-ahead forget

await probe('specimen, keyboard', async ({ page, base, engine, see, expect, ax }) => {
  const tab = engine === 'webkit' ? 'Alt+Tab' : 'Tab'
  const press = async (...keys) => { for (const k of keys) await page.keyboard.press(k) }
  await page.goto(base + specimen)
  await press(tab)
  expect('Tab lands on the first radio, nothing chosen', [await at(page), await data(page)], ['cook=bake', 'season=Autumn&variety=&add=sugar'])
  await press('Space'); expect('Space chooses', (await data(page)).startsWith('cook=bake'), true)
  await press('ArrowDown'); expect('an arrow chooses the other', [await at(page), (await data(page)).startsWith('cook=stew')], ['cook=stew', true])
  await press('Space'); expect('Space again does not unchoose', (await data(page)).startsWith('cook=stew'), true)
  await press(tab, tab); expect('two Tabs: the variety', await at(page), 'variety')
  await page.keyboard.type('vr'); expect('two letters reach Vranja', await state(page), ['Vranja', ''])
  await press(tab, tab, 'Space'); expect('second box ticked, first untouched', await data(page), 'cook=stew&season=Autumn&variety=Vranja&add=sugar&add=lemon')
  await press('ArrowDown', 'KeyC'); expect('arrows and letters leave boxes alone', await data(page), 'cook=stew&season=Autumn&variety=Vranja&add=sugar&add=lemon')
  see('tree', await ax('form'))
  await press('Enter'); await page.waitForURL(/\?/)
  expect('Enter saves, the switch is not sent', new URL(page.url()).search, '?cook=stew&season=Autumn&variety=Vranja&add=sugar&add=lemon')
})

await probe('specimen, the rewritten list', async ({ page, base, see, expect }) => {
  await page.goto(base + specimen)
  const season = (s) => page.selectOption('[name=season]', s)
  await page.selectOption('[name=variety]', 'Vranja')
  await season('Winter'); expect('still offered: kept', await state(page), ['Vranja', ''])
  await season('Spring'); expect('not offered: empty, and said', await state(page), ['', 'No Vranja in spring. Choose another.'])
  expect('and Save is refused', await page.evaluate(() => document.forms[0].variety.validity.valueMissing), true)
  await season('Autumn'); expect('back again: the answer returns', await state(page), ['Vranja', ''])
  await page.focus('[name=season]'); await settle(page)
  await page.evaluate(() => { window.seen = []; document.forms[0].season.addEventListener('change', (e) => seen.push(e.target.value)) })
  await page.keyboard.type('su'); await page.keyboard.press('Tab')
  see('change events while typing "su"', await page.evaluate(() => seen))
  expect('typed to summer: kept', await state(page), ['Vranja', ''])
  await page.goto(base + specimen); await page.selectOption('[name=variety]', 'Vranja'); await season('Winter')
  await page.goto(base + '/dev/index.html'); await page.goBack(); await page.waitForTimeout(500)
  expect('after Back: season, variety, list, message', await page.evaluate(() => [document.forms[0].season.value, document.forms[0].variety.value, [...document.forms[0].variety.options].map((o) => o.value).join(), document.getElementById('gone').textContent]), ['Winter', 'Vranja', ',Vranja,Belle', ''])
  await page.goto(base + specimen); await season('Winter'); await page.selectOption('[name=variety]', 'Belle')
  await page.goto(base + '/dev/index.html'); await page.goBack(); await page.waitForTimeout(500)
  expect('after Back, a winter-only variety: kept', await state(page), ['Belle', ''])
})

await probe('specimen, pointer and the switch', async ({ page, base, see, expect }) => {
  await page.goto(base + specimen)
  await page.getByText('Stew', { exact: true }).click(); await page.getByText('Lemon').click(); await page.getByText('Sugar').click()
  expect('a click on the words chooses; on a ticked box it unticks', await data(page), 'cook=stew&season=Autumn&variety=&add=lemon')
  await page.locator('#bake-why').click(); expect('a click on the description outside the label chooses nothing', (await data(page)).startsWith('cook=stew'), true)
  await page.getByText('Weigh in pounds').click()
  expect('the switch acts now', await page.textContent('#weight'), '11 lb')
  see('the standard\'s switch attribute is known', await page.evaluate(() => 'switch' in HTMLInputElement.prototype))
})

// The other way: the same rewrite written as the in-use tool writes it, and with nothing kept at all.
await probe('the rewrite written otherwise', async ({ page, blank, see, expect }) => {
  const lists = `const L = { Autumn: ['Champion', 'Vranja'], Spring: ['Pink Lady'], Summer: ['Vranja'], Winter: ['Ida', 'Vranja'] }, [s, v] = document.querySelectorAll('select')`
  const html = (body) => `<form><select name="season"><option>Autumn</option><option>Spring</option><option>Summer</option><option>Winter</option></select><select name="variety"></select></form><script>${lists}
    const fill = () => { ${body} }; fill(); s.onchange = fill</script>`
  for (const [name, body, winter, typed] of [
    ['nothing kept', `v.replaceChildren(...L[s.value].map((n) => new Option(n)))`, 'Ida', 'Vranja'],
    ['old value read at each rewrite, fallback', `const old = v.value; v.replaceChildren(new Option('everything', 'all'), ...L[s.value].map((n) => new Option(n))); v.value = old; if (v.value !== old || !old) v.value = 'all'`, 'Vranja', 'all'],
  ]) {
    await blank(html(body), { css: false }); await page.selectOption('[name=variety]', 'Vranja'); await page.selectOption('[name=season]', 'Winter')
    expect(`${name}: season Winter`, await page.$eval('[name=variety]', (e) => e.value), winter)
    await page.selectOption('[name=season]', 'Autumn'); await page.selectOption('[name=variety]', 'Vranja'); await page.focus('[name=season]'); await settle(page)
    await page.keyboard.type('su')
    const got = await page.$eval('[name=variety]', (e) => e.value)
    if (name !== 'nothing kept') expect(`${name}: typed to summer`, got, typed)
  }
})

for (const css of [false, true]) await probe(`one group, what one key or click does to the rest, ${css ? 'kit css' : 'no css'}`, async ({ page, blank, engine, see, expect }) => {
  const kept = css && engine === 'chromium'
  const list = `<form><select name="m" multiple size="4">${['a', 'b', 'c', 'd'].map((v) => `<option${'ac'.includes(v) ? ' selected' : ''}>${v}</option>`).join('')}</select></form>`
  await blank(list, { css }); await page.focus('select'); await page.keyboard.press('ArrowDown')
  expect('multiple, a and c chosen, one arrow: both kept?', await data(page) === 'm=a&m=c', kept)
  await blank(list, { css })
  try { await page.locator('option').nth(1).click({ timeout: 3000 }); see('multiple, plain click on b', await data(page)) } catch { see('multiple, plain click on b', 'Playwright cannot click the native list here') }
  for (const [how, act] of [
    ['click again', () => page.locator('option').nth(1).click({ timeout: 3000 })],
    ['Meta+click', () => page.locator('option').nth(1).click({ modifiers: ['Meta'], timeout: 3000 })],
    ['Control+click', () => page.locator('option').nth(1).click({ modifiers: ['Control'], timeout: 3000 })],
    ['Space', async () => { await page.locator('option').nth(1).focus({ timeout: 3000 }).catch(() => page.focus('select')); await page.keyboard.press('Space') }],
  ]) {
    await blank('<form><select name="s" size="3"><option>a</option><option selected>b</option><option>c</option></select></form>', { css })
    try { await act(); see(`single list, b chosen, ${how}`, await data(page) || '(nothing)') } catch (e) { see(how, e.message.split('\n')[0]) }
  }
})

await probe('what silence sends', async ({ page, blank, expect }) => {
  await blank(`<form><fieldset><input type="radio" name="r" value="1"></fieldset><input type="checkbox" name="c"><select name="m" multiple><option>a</option></select><select name="l" size="3"><option>a</option></select></form>`, { css: false })
  expect('nothing chosen in any of four: no names at all', await data(page), '')
  await blank(`<form><select name="saved"><option>Champion</option><option selected disabled>Quince of Portugal (withdrawn)</option></select></form>`, { css: false })
  expect('a saved answer marked disabled is not sent', await data(page), '')
  await blank(`<form><select name="saved"><option>Champion</option><option>Vranja</option></select></form>`, { css: false })
  expect('a saved answer left out of the list: the first is sent', await data(page), 'saved=Champion')
})

// The other way: the list narrowed as the page is read, before the browser restores the answers.
await probe('Back, narrowed too early', async ({ page, base, expect }) => {
  await page.route('**/which-of-these.html', async (route) => { const r = await route.fetch(); route.fulfill({ response: r, body: (await r.text()).replace("addEventListener('pageshow'", "offer(); addEventListener('pageshow'") }) })
  await page.goto(base + specimen); await page.selectOption('[name=season]', 'Winter'); await page.selectOption('[name=variety]', 'Belle')
  await page.goto(base + '/dev/index.html'); await page.goBack(); await page.waitForTimeout(500)
  expect('after Back, a winter-only variety: lost', await page.evaluate(() => [document.forms[0].season.value, document.forms[0].variety.value]), ['Winter', ''])
})

await probe('no script: the whole list, and any pair is sent', async ({ page, base, expect }) => {
  await page.route('**/which-of-these.html', async (route) => { const r = await route.fetch(); route.fulfill({ response: r, body: (await r.text()).replace(/<script>[^]*<\/script>/, '') }) })
  await page.goto(base + specimen); await page.selectOption('[name=season]', 'Winter'); await page.selectOption('[name=variety]', 'Belle')
  expect('winter and Belle', await data(page), 'season=Winter&variety=Belle&add=sugar')
  await page.selectOption('[name=variety]', 'Bramley')
  expect('winter and Bramley, which do not go together', await data(page), 'season=Winter&variety=Bramley&add=sugar')
})

await probe('one select for the pair, grouped, no script', async ({ page, blank, expect }) => {
  await blank(`<form><label>Variety <select name="pick" required><option value="">Choose</option>${[['Autumn', 'Champion', 'Vranja'], ['Winter', 'Ida', 'Vranja']].map(([s, ...v]) => `<optgroup label="${s}">${v.map((n) => `<option value="${s} ${n}">${n}, ${s.toLowerCase()}</option>`).join('')}</optgroup>`).join('')}</select></label></form>`, { css: false })
  await page.focus('select'); await page.keyboard.type('vr')
  expect('letters reach the first Vranja, autumn', await data(page), 'pick=Autumn+Vranja')
  await settle(page); await page.keyboard.type('vranja, w')
  expect('more letters reach winter', await data(page), 'pick=Winter+Vranja')
})

// The recipe's own text, set where a stranger would set it: in a page whose first form is a search.
const blocks = [...readFileSync(new URL('../recipes/which-of-these.md', import.meta.url), 'utf8').matchAll(/^```html\n([^]*?)^```/gm)].map(([, code]) => code)
const whole = (page) => page.evaluate(() => { const f = document.querySelector('[name=season]').form; return [f.season.value, f.variety.value, [...f.variety.options].slice(1).map((o) => o.value).join(), document.getElementById('gone').textContent] })
const stranger = async (page, base, change = (html) => html) => {
  await page.unrouteAll()
  await page.route('**/stranger.html', (route) => route.fulfill({ contentType: 'text/html', body: `<!doctype html><html lang="en"><meta charset="utf-8"><title>t</title><form role="search"><input name="q" aria-label="Search"></form>${change(blocks.join('\n'))}` }))
  await page.route('**/batches', (route) => route.fulfill({ contentType: 'text/html', body: '<p>Saved</p>' }))
  await page.goto(base + '/stranger.html')
}
await probe('the recipe\'s own text, after another form', async ({ page, base, expect, see }) => {
  const errors = []; page.on('pageerror', (e) => errors.push(e.message))
  const specimenText = readFileSync(new URL('../recipes/which-of-these.html', import.meta.url), 'utf8')
  expect('the specimen runs the same scripts', blocks.map((b) => specimenText.includes(b.match(/<script>\n([^]*?)<\/script>/)[1])), [true, true])
  await stranger(page, base)
  expect('narrowed on opening', await whole(page), ['Autumn', '', 'Champion,Vranja,Bramley', ''])
  await page.selectOption('[name=variety]', 'Vranja'); await page.selectOption('[name=season]', 'Spring')
  expect('lost, and said', await whole(page), ['Spring', '', 'Pink Lady', 'No Vranja in spring. Choose another.'])
  see('the field, described', await page.locator('p:has([name=variety])').ariaSnapshot())
  const reset = () => page.evaluate(async () => { document.querySelector('[name=season]').form.reset(); await new Promise((done) => setTimeout(done, 50)) })
  await reset(); expect('reset: as on opening', await whole(page), ['Autumn', '', 'Champion,Vranja,Bramley', ''])
  await page.selectOption('[name=season]', 'Spring'); expect('and nothing remembered', await whole(page), ['Spring', '', 'Pink Lady', ''])

  await page.getByLabel('Stew').check(); await page.selectOption('[name=season]', 'Winter'); await page.selectOption('[name=variety]', 'Belle')
  const [request] = await Promise.all([page.waitForRequest('**/batches'), page.waitForURL('**/batches'), page.getByRole('button', { name: 'Save' }).click()])
  expect('Save posts; no reminder, switch or Bold in it', [request.method(), request.postData()], ['POST', 'cook=stew&season=Winter&variety=Belle&add=sugar'])
  await page.goBack(); await page.waitForTimeout(500)
  expect('after Back', await whole(page), ['Winter', 'Belle', 'Vranja,Belle', ''])

  await page.getByRole('button', { name: 'Bold' }).click()
  expect('Bold is down', await page.evaluate(() => [document.getElementById('bold').getAttribute('aria-pressed'), document.getElementById('jar').style.fontWeight]), ['true', 'bold'])
  await page.getByRole('button', { name: 'Bold' }).click()
  expect('and up', await page.evaluate(() => [document.getElementById('bold').getAttribute('aria-pressed'), document.getElementById('jar').style.fontWeight]), ['false', ''])
  expect('no page errors', errors, [])

  // The other way: no line for reset.
  await stranger(page, base, (html) => html.replace(/^ *form\.addEventListener\('reset'.*$/m, ''))
  await page.selectOption('[name=variety]', 'Vranja'); await page.selectOption('[name=season]', 'Spring'); await reset()
  expect('without the reset line: stale', await whole(page), ['Autumn', '', 'Pink Lady', 'No Vranja in spring. Choose another.'])
})

// On one page with the script of It said no, which judges at `input`.
await probe('refused, then answered by the season', async ({ page, base, expect }) => {
  const refusal = readFileSync(new URL('../recipes/refused-and-corrected.md', import.meta.url), 'utf8').match(/<script>\n\{\n  const told[^]*?<\/script>/)[0]
  const told = () => page.evaluate(() => { const v = document.querySelector('[name=variety]'), g = document.querySelector('fieldset'); return [v.value, v.getAttribute('aria-invalid'), [...document.querySelectorAll('.why')].filter((n) => !n.hidden).length, g.getAttribute('role'), g.getAttribute('aria-invalid')] })
  for (const [name, change, clean] of [['the recipe', (h) => h, true], ['control, no input event', (h) => h.replace(/^ *variety\.dispatchEvent.*$/m, ''), false]]) {
    await stranger(page, base, (html) => change(html) + refusal)
    await page.selectOption('[name=variety]', 'Vranja'); await page.selectOption('[name=season]', 'Spring')
    await page.getByRole('button', { name: 'Save' }).click()
    expect(`${name}: both questions refused, the first on a radiogroup`, await told(), ['', 'true', 2, 'radiogroup', 'true'])
    await page.getByLabel('Stew').check(); await page.selectOption('[name=season]', 'Autumn')
    expect(`${name}: Vranja is back, marked, reasons left`, (await told()).slice(0, 3), clean ? ['Vranja', null, 0] : ['Vranja', 'true', 1])
  }
})

await probe('a saved pair that disagrees', async ({ page, base, expect }) => {
  const saved = (html) => html.replace('<option>Spring', '<option selected>Spring').replace('<option data-in="Autumn Summer Winter">', '<option selected data-in="Autumn Summer Winter">')
  await stranger(page, base, saved)
  expect('left as it stands', await whole(page), ['Spring', 'Vranja', 'Vranja,Pink Lady', ''])
  await page.selectOption('[name=season]', 'Winter'); expect('to Winter: kept', (await whole(page))[1], 'Vranja')
  await page.selectOption('[name=season]', 'Spring'); expect('and to Spring, by hand: lost and said', await whole(page), ['Spring', '', 'Pink Lady', 'No Vranja in spring. Choose another.'])
  await stranger(page, base, (html) => saved(html).replace('offer(variety.value)', 'offer()'))
  expect('the other way, nothing left standing: emptied untouched', (await whole(page))[1], '')
})

await probe('the switch after Back', async ({ page, base, expect }) => {
  const agree = async (change) => {
    await stranger(page, base, change)
    await page.getByRole('switch').check(); await page.goto(base + '/dev/index.html'); await page.goBack(); await page.waitForTimeout(500)
    return page.evaluate(() => [document.getElementById('pounds').checked, document.getElementById('weight').value])
  }
  const off = await agree(); expect('tick and weight agree', off[0] === (off[1] === '11 lb'), true)
  expect('the other way, without autocomplete="off": ticked, still kilograms', await agree((html) => html.replace(' autocomplete="off"', '')), [true, '5 kg'])
})

await probe('an arrow on a closed select', async ({ page, blank, see }) => {
  await blank('<select><option>Autumn<option>Spring<option>Summer</select>', { css: false })
  await page.focus('select'); await page.keyboard.press('ArrowDown'); await page.waitForTimeout(300)
  see('value, and whether the list is open', await page.evaluate(() => { const s = document.querySelector('select'); let open = 'not told'; try { open = s.matches(':open') } catch {} return [s.value, open] }))
})
