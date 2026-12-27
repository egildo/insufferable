// The specimen in plain HTML: does arriving at a link, a summary or a radio commit the person to anything?
import { probe } from './browser.mjs'

const path = '/specs/006-next-key/recipes/look-before-choosing.html'

await probe('look before choosing: plain HTML', async ({ page, base, engine, see, expect, ax }) => {
  const open = async (hash = '') => { await page.goto('about:blank'); await page.goto(`${base}${path}${hash}`) }
  const at = () => page.evaluate(() => { const a = document.activeElement; return a === document.body ? 'body' : (a.closest('label')?.textContent ?? a.textContent).trim() })
  const where = () => page.evaluate(() => [location.hash, Math.round(scrollY), document.querySelector('details').open, document.querySelector('[name=by]:checked').value])
  const tab = engine === 'webkit' ? 'Alt+Tab' : 'Tab'
  const settle = () => page.waitForTimeout(400)

  await open()
  if (engine === 'webkit') {
    await page.keyboard.press('Tab')
    see('WebKit, plain Tab first lands on', await at())
    await open()
  }
  see('nav tree', await ax('nav'))
  const walk = []
  for (let i = 0; i < 3; i++) { await page.keyboard.press(tab); walk.push(await at()) }
  see('Tab walk', walk)
  expect('after walking: hash, scroll, open, radio', await where(), ['', 0, false, 'weight'])

  // search by letter: plain HTML has none
  await page.keyboard.type('f'); await settle()
  expect('typing f on a summary moves nothing', await at(), 'Storing')

  // Space
  await page.keyboard.press('Space'); await settle()
  expect('Space on summary opens it and scrolls nothing', await where(), ['', 0, true, 'weight'])
  await page.keyboard.press(tab)
  expect('Tab now enters the branch', await at(), 'Jars')
  await page.keyboard.press('Space'); await settle()
  const afterSpace = await where()
  expect('Space on a link follows nothing', afterSpace[0], '')
  see('Space on a link scrolls the page by (the menu is fixed)', afterSpace[1])
  await page.evaluate(() => scrollTo(0, 0))
  await page.keyboard.press('Enter'); await settle()
  const chosen = await where()
  expect('Enter follows', chosen[0], '#jars')
  expect('and the page moves', chosen[1] > 0, true)
  see('focus after Enter', await at())
  await page.keyboard.press(tab)
  see('next Tab after following', await at())

  // pointer
  await open()
  await page.getByRole('link', { name: 'Syrup' }).hover(); await settle()
  expect('hover chooses nothing', (await where()).slice(0, 2), ['', 0])
  await page.getByRole('link', { name: 'Syrup' }).click(); await settle()
  expect('click chooses at once', (await where())[0], '#syrup')

  // closed branch and an address inside it: the address is the target, not the link
  await open('#pantry'); await settle()
  expect('address #pantry: the menu branch that holds it is open', (await where())[2], true)

  // the list drawn again, under a focused link
  await open()
  await page.getByRole('link', { name: 'Syrup' }).focus()
  await page.evaluate(() => { const ul = document.querySelector('nav > ul'); ul.innerHTML = ul.innerHTML })
  await settle()
  expect('new nodes: focus falls to', await at(), 'body')
  await page.getByRole('link', { name: 'Syrup' }).focus()
  const can = await page.evaluate(() => { const li = document.querySelector('nav li:nth-child(2)'); if (!li.parentNode.moveBefore) return false; li.parentNode.moveBefore(li, li.parentNode.firstElementChild); return true })
  see('moveBefore exists; focus after moving with it', [can, await at()])
  await page.evaluate(() => { const li = document.activeElement.closest('li'); li.parentNode.append(li) })
  see('focus after moving with append', await at())

  // refusal
  await open()
  await page.evaluate(() => document.querySelector('nav').addEventListener('click', (e) => { if (e.target.hash === '#syrup') e.preventDefault() }))
  await page.getByRole('link', { name: 'Syrup' }).focus()
  await page.keyboard.press('Enter'); await settle()
  expect('refused link: hash, scroll, focus', [...(await where()).slice(0, 2), await at()], ['', 0, 'Syrup'])

  // the near miss: radios, arrows choose natively
  await open()
  await page.getByRole('radio', { name: 'Weight' }).focus()
  await page.keyboard.press('ArrowDown'); await settle()
  expect('arrow on a radio focuses and chooses', [await at(), (await where())[3]], ['Price', 'price'])
  expect('and nothing moves', (await where())[1], 0)
  expect('the other passage shows', await page.locator('.price').isVisible(), true)

  // refusing a radio
  await open()
  await page.evaluate(() => { window.heard = []; const f = document.querySelector('fieldset'); for (const t of ['click', 'input', 'change']) f.addEventListener(t, (e) => { window.heard.push(t); if (t === 'click' && e.target.value === 'price') e.preventDefault() }) })
  await page.getByRole('radio', { name: 'Weight' }).focus()
  await page.keyboard.press('ArrowDown'); await settle()
  see('arrow with click cancelled: events, checked, focus', [await page.evaluate(() => window.heard), (await where())[3], await at()])

  // the case that must come out the other way: the same radios where choosing moves
  await open()
  await page.evaluate(() => document.querySelector('fieldset').addEventListener('change', () => document.querySelector('#pantry').scrollIntoView()))
  await page.getByRole('radio', { name: 'Weight' }).focus()
  await page.keyboard.press('ArrowDown'); await settle()
  expect('radios that move the page: one arrow and the person is moved', (await where())[1] > 0, true)
})
