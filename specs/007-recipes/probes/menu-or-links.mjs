// The page's blocks as printed, with nothing of the kit on the page. A held key is Playwright's: keydowns with no keyup between, marked as repeats.
import { printed, probe, serve, settles } from './lib.mjs'

const { html: [links, fold, buttons, style, closer, menu, form], wrong: [mistake] } = printed('menu-or-links')
const doc = (body) => `<!doctype html><html lang="en"><meta charset="utf-8"><title>t</title>${body}`
const pages = {
  '/links': links + closer + '<p><a id="after" href="/after">After</a></p>',
  '/bare': links,
  '/form': form,
  '/form-menu': form + menu,
  '/menu': '<input id="before" aria-label="before">' + buttons + menu + '<input id="after" aria-label="after">',
  '/plain': buttons + '<input id="after" aria-label="after">',
  '/rows': buttons + buttons.replace(/<p id="said"[\s\S]*$/, '').replaceAll('quince', 'damson').replaceAll('Quince', 'Damson').replace('id="actions"', 'id="more-actions"') + menu,
}
let got = []
const site = await serve(({ method, path, body }) => {
  if (method === 'POST') { got.push(body); return { status: 303, headers: { location: '/done' } } }
  return doc(pages[path] ?? '<p>there</p>')
})

await probe('menu or links', async ({ page, blank, engine, expect }) => {
  const go = (path) => page.goto(site.at + path)
  const focus = () => page.evaluate(() => document.activeElement === document.body ? 'body' : document.activeElement.id || document.activeElement.textContent.trim())
  const is = async (name, want) => expect(name, await settles(focus, want), want)
  const open = (id) => page.evaluate((id) => document.getElementById(id).matches(':popover-open'), id)
  const said = () => page.evaluate(() => document.getElementById('said').textContent)
  const press = (key) => page.keyboard.press(key)
  const tab = (shift) => press(`${engine === 'webkit' ? 'Alt+' : ''}${shift ? 'Shift+' : ''}Tab`)
  const button = '[popovertarget=pages]'

  console.log(' -- links')
  await go('/links')
  await page.click(button)
  await is('a press leaves the focus on the button', 'Kitchen pages')
  await tab(); await is('Tab to the first link', 'Cook a batch')
  await press('ArrowDown'); await is('the arrows leave the focus there', 'Cook a batch')
  await press('Escape'); await is('Escape returns to the button', 'Kitchen pages')
  await page.click(button); await tab(); await tab(); await tab()
  await settles(() => open('pages'), false)
  expect('Tab past the last link closes it', [await open('pages'), await focus()], [false, 'after'])
  await go('/links'); await page.evaluate(() => { document.querySelector('[href="/visits"]').href = '#after' })
  await page.click(button); await page.click('text=Choose a day'); await page.waitForTimeout(100)
  expect('a link to this same page closes it', await open('pages'), false)
  await go('/bare'); await page.evaluate(() => { document.querySelector('[href="/visits"]').href = '#x' })
  await page.click(button); await page.click('text=Choose a day'); await page.waitForTimeout(100)
  expect('without the script it stays', await open('pages'), true)
  await go('/bare'); await page.click(button)
  const clicked = await focus()
  await page.goto(site.at + '/bare'); await page.setContent(doc(links + '<p><a href="/after">After</a></p>'))
  await page.click(button); await tab(); await tab(); await tab(); await page.waitForTimeout(200)
  expect('without the script, Tab past the last leaves it open', await open('pages'), true)
  expect('and only WebKit leaves a clicked button without focus', clicked, engine === 'webkit' ? 'body' : 'Kitchen pages')

  await go('/bare'); await page.click(button); await page.click('[href="/batches"]', { trial: true }); await page.focus('[href="/batches"]'); await press('Escape'); await page.waitForTimeout(100)
  expect('without the script, WebKit has no button to return to', await focus(), engine === 'webkit' ? 'body' : 'Kitchen pages')

  console.log(' -- the fold')
  await page.setContent(doc(fold + '<a href="#x">x</a>'))
  await page.focus('summary'); await press('Enter')
  expect('the fold opens with no script', await page.isVisible('details p'), true)
  await page.setContent(doc(`<details><summary>Kitchen pages</summary>${links.match(/<nav[\s\S]*<\/nav>/)[0]}</details>`))
  await page.focus('summary'); await press('Enter'); await tab()
  await is('the same nav in a details', 'Cook a batch')

  console.log(' -- the buttons, no menu')
  await go('/plain')
  await page.focus('#actions'); await press('Enter')
  expect('opens, focus stays', [await open('quince'), await focus()], [true, 'actions'])
  await tab(); await is('each item a Tab stop', 'Duplicate')
  await press('Enter')
  expect('a choice acts and closes', [await said(), await open('quince')], ['Duplicate: Quince', false])
  await is('and the focus is back on the button', 'actions')
  await page.click('#actions'); await page.click('text=Mark as paid'); await page.waitForTimeout(100)
  expect('by pointer, only WebKit loses the focus', await focus(), engine === 'webkit' ? 'body' : 'actions')
  await go('/plain'); await page.focus('#actions'); await press('Enter'); await press('Escape')
  await press('Enter'); await press('Escape')
  expect('Escape closes', [await open('quince'), await focus()], [false, 'actions'])
  await press('Enter'); await page.mouse.click(5, 400)
  expect('a click outside closes', await open('quince'), false)
  await go('/plain'); await page.click('#actions'); await page.click('text=Send a reminder', { force: true })
  expect('the unavailable item does nothing', [await said(), await open('quince')], ['', true])
  expect('the button says nothing of a menu', await page.getAttribute('#actions', 'aria-haspopup'), null)

  console.log(' -- where it opens')
  const boxes = () => page.evaluate(() => { const r = (id) => document.getElementById(id).getBoundingClientRect(); return [r('actions'), r('quince')].map((b) => ({ x: b.x, y: b.y, bottom: b.bottom })) })
  let [b, m] = await boxes()
  expect('with no stylesheet, in the middle of the window', m.x > 200 && m.y > 100, true)
  await page.addStyleTag({ content: style.replace(/<\/?style>/g, '') })
  ;[b, m] = await boxes()
  expect('with the style, under its button, at its start', [Math.round(m.x - b.x), Math.round(m.y - b.bottom)], [0, 0])
  for (const [place, css] of [['at the end of a line', 'display:flex;justify-content:flex-end'], ['there and low in the window', 'display:flex;justify-content:flex-end;padding-top:90vh']]) {
    await blank(`<div style="${css}">${buttons}</div>${style}`, { css: false }); await page.click('#actions'); await settles(() => open('quince'), true)
    const [line, ends, over] = await page.evaluate(() => { const r = (id) => document.getElementById(id).getBoundingClientRect(), b = r('actions'), m = r('quince'); return [new Set([...document.querySelectorAll('#quince > button')].map((i) => Math.round(i.getBoundingClientRect().height))).size, Math.round(Math.abs(m.right - b.right)), m.bottom > b.top && m.top < b.bottom] })
    expect(`with the style, ${place}: no item wraps, it ends with its button and does not cover it`, [line, ends, over], [1, 0, false])
  }
  await go('/plain'); await page.addStyleTag({ content: style.replace(/<\/?style>/g, '') }); await page.click('#actions'); await settles(() => open('quince'), true)
  expect('one item to a line', await page.$$eval('#quince > button', (all) => new Set(all.map((i) => i.getBoundingClientRect().top)).size), 4)
  const colour = (n) => page.$eval(`#quince > button:nth-of-type(${n})`, (i) => getComputedStyle(i).color)
  expect('the unavailable item looks different', await colour(3) !== await colour(1), true)

  console.log(' -- the menu')
  await go('/menu')
  const attrs = () => page.$eval('#actions', (x) => [x.getAttribute('aria-haspopup'), x.getAttribute('aria-expanded')])
  expect('before', await attrs(), ['menu', 'false'])
  expect('roles and name', await page.evaluate(() => { const m = document.getElementById('quince'); return [m.getAttribute('role'), m.getAttribute('aria-labelledby'), m.querySelectorAll('[role=menuitem]').length] }), ['menu', 'actions', 4])
  for (const [how, first] of [['Enter', 'Duplicate'], ['Space', 'Duplicate'], ['ArrowDown', 'Duplicate'], ['ArrowUp', 'Delete']]) {
    await page.focus('#actions'); await press(how); await is(`${how} opens on ${first}`, first)
    expect('expanded', await settles(attrs, ['menu', 'true']), ['menu', 'true'])
    await press('Escape'); await is('Escape returns to the button', 'actions')
  }
  await page.click('#actions'); await is('a click opens on the first', 'Duplicate')
  const walk = []
  for (const key of ['ArrowDown', 'ArrowDown', 'ArrowDown', 'ArrowDown', 'ArrowUp', 'Home', 'End']) { await press(key); walk.push(await focus()) }
  expect('Down, wrap, Up, Home, End', walk, ['Mark as paid', 'Send a reminder (no address)', 'Delete', 'Duplicate', 'Delete', 'Duplicate', 'Delete'])
  await press('Home'); await press('ArrowDown'); await press('ArrowDown'); await press('Enter'); await page.waitForTimeout(150)
  expect('unavailable: nothing, and it stays', [await said(), await open('quince'), await focus()], ['', true, 'Send a reminder (no address)'])
  await press('Home'); await press('Enter')
  expect('Enter: closes, acts', [await open('quince'), await said()], [false, 'Duplicate: Quince'])
  await is('back on the button', 'actions')
  expect('not expanded again', await settles(attrs, ['menu', 'false']), ['menu', 'false'])
  expect('the menu was closed when the app acted', await page.evaluate(async () => {
    let seen
    document.addEventListener('click', (e) => { if (e.target.closest('[role=menuitem]')) seen = document.getElementById('quince').matches(':popover-open') })
    document.getElementById('quince').showPopover(); document.querySelector('#quince button').click(); return seen
  }), false)
  await page.addStyleTag({ content: style.replace(/<\/?style>/g, '') })
  for (const key of ['ArrowDown', 'ArrowUp', 'Enter']) {
    await page.focus('#actions'); await press(key); await settles(() => open('quince'), true)
    const [b, m] = await boxes()
    expect(`with the style, ${key} opens it under its button`, [Math.round(m.x - b.x), Math.round(m.y - b.bottom)], [0, 0])
    await press('Escape')
  }
  await go('/menu'); await page.focus('#actions'); await press('Enter'); await is('open', 'Duplicate'); await tab()
  await is('Tab closes and goes on from the button', 'after')
  expect('closed', await open('quince'), false)
  await page.focus('#actions'); await press('Enter'); await is('open', 'Duplicate'); await tab(true)
  await is('Shift and Tab goes back from the button', 'before')
  await page.focus('#actions'); await press('Enter'); await is('open', 'Duplicate'); await page.mouse.click(5, 400)
  expect('a click outside closes', await open('quince'), false)
  await page.focus('#actions'); await press('Enter'); await is('open', 'Duplicate'); await press('Control+ArrowDown'); await press('Alt+ArrowDown')
  await is('Ctrl and Alt are left alone', 'Duplicate')
  await press('m'); await is('a letter does nothing here', 'Duplicate')
  await press('Escape')
  await page.focus('#actions')
  for (let i = 0; i < 4; i++) { await page.keyboard.down('Enter'); await page.waitForTimeout(60) }
  await page.keyboard.up('Enter')
  expect('a held Enter opens and chooses nothing', [await open('quince'), await said(), await focus()], [true, '', 'Duplicate'])

  console.log(' -- without the menu script')
  await go('/plain')
  await page.focus('#actions'); await press('ArrowDown'); await page.waitForTimeout(100)
  expect('the buttons remain, and Down does not open them', await open('quince'), false)

  console.log(' -- two rows, and a disabled item')
  await go('/rows'); await page.click('#more-actions'); await is('the second menu opens', 'Duplicate'); await press('Enter')
  expect('it says its own record', await said(), 'Duplicate: Damson')
  await go('/menu'); await page.$eval('#quince > button:nth-of-type(2)', (i) => { i.disabled = true })
  await page.focus('#actions'); await press('Enter'); await is('open', 'Duplicate'); await press('ArrowDown'); await press('ArrowDown'); await page.waitForTimeout(100)
  expect('the arrows cannot pass a disabled button', await focus(), 'Duplicate')

  console.log(' -- the form')
  got = []
  await go('/form'); await page.click('text=More')
  expect('More opens and sends nothing', [await open('more'), got.length], [true, 0])
  await page.click('#more >> text=Duplicate'); await page.waitForURL('**/done')
  expect('an item sends its name and value, with no script', got, ['do=duplicate'])
  got = []
  await go('/form-menu'); await page.focus('#more-button'); await press('Enter'); await is('with the menu script it opens on the first item', 'Duplicate')
  expect('  and the menu has the name of its button', await page.getByRole('menu', { name: 'More', exact: true }).count(), 1)
  await press('Enter'); await page.waitForURL('**/done')
  expect('  and the item still sends', got[0], 'do=duplicate')
  await go('/links'); await page.evaluate(() => document.getElementById('after').remove()); await page.click(button); await tab(); await tab(); await tab(); await page.waitForTimeout(150)
  expect('with nothing after the links, Tab past the last leaves the list open', await open('pages'), true)

  console.log(' -- the mistake')
  await page.setContent(doc(mistake))
  expect('two menu items and no links', [await page.getByRole('menuitem').count(), await page.getByRole('link').count()], [2, 0])
  await page.focus('[href="/batches"]'); await press('ArrowDown'); await page.waitForTimeout(100)
  await is('Down does nothing', 'Cook a batch')
})
site.close()
